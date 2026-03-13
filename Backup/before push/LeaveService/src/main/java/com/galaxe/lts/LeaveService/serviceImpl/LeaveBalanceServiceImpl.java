package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.LocalDate;
import java.time.Month;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.galaxe.lts.LeaveService.entity.LeaveAllocation;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.repository.LeaveAllocationRepository;
import com.galaxe.lts.LeaveService.repository.LeaveBalanceRepository;
import com.galaxe.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.HolidayResponse;
import com.galaxe.lts.LeaveService.responseModal.HolidayVO;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.responseModal.UserProfileVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.responseModal.UserResponseList;
import com.galaxe.lts.LeaveService.service.LeaveBalanceService;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;
import com.galaxe.lts.LeaveService.service.LeaveSubCategoryMasterService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveBalanceServiceImpl implements LeaveBalanceService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;

	@Autowired
	LeaveAllocationRepository leaveAllocationRepository;

	@Autowired
	LeaveSubCategoryMasterService leaveSubCategoryMasterService;

	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Flux<LeaveBalanceVO> getLeaveBalanceByEmpCode(String empCode) {
		LOGGER.info("LeaveBalanceServiceImpl: getLeaveBalanceByEmpCode() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					UserProfileVO user = userResponse.getData();
					return leaveBalanceRepository.findByUserId(user.getId()).flatMap(leave -> {
						return leaveSubCategoryMasterRepository.findById(leave.getLeaveId())
								.map(leaveSubCategoryMaster -> {
									LeaveBalanceVO leaveBalanceVO = commonMapper.mapLeaveBalanceFromBO(leave);
									leaveBalanceVO.setLeaveType(leaveSubCategoryMaster.getLeaveSubCategory());
									return leaveBalanceVO;
								});
					});
				}).sort(Comparator.comparing(LeaveBalanceVO::getLeaveType)).doFinally(signalType -> {
					LOGGER.info("LeaveBalanceServiceImpl: getLeaveBalanceByEmpCode() Completed");
				});
	}

	private Flux<UserProfileVO> getAllUsers() {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "/api/user/get-all-users").retrieve()
				.bodyToFlux(UserResponseList.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Flux.fromIterable(response.getData());
					} else {
						return Flux.empty();
					}
				});
	}

	@Scheduled(cron = "0 0 0 L * ?")
	public Mono<Void> updateEarnedLeaveBalance() {
		return getAllUsers().flatMapSequential(user -> {
			return createOrUpdateLeaveAllocation(user.getId(), 1).then(createOrUpdateLeaveBalance(user.getId(), 1));
		}).then();
	}

	private Mono<Void> createOrUpdateLeaveAllocation(Integer userId, Integer leaveTypeId) {
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveAllocation newLeaveAllocation = new LeaveAllocation();
			newLeaveAllocation.setUserId(userId);
			newLeaveAllocation.setLeaveId(leaveTypeId);
			newLeaveAllocation.setNoOfLeaveInDays(0);
			return leaveAllocationRepository.save(newLeaveAllocation);
		})).flatMap(leaveAllocation -> updateLeaveAllocationForEarnedLeave(userId, leaveTypeId));
	}

	private Mono<Void> updateLeaveAllocationForEarnedLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());

		if (currentDate.equals(endOfMonth)) {
			AtomicInteger balance = new AtomicInteger(0);

			return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).flatMap(leaveAllocation -> {
				int currentBalance = Optional.ofNullable(leaveAllocation.getNoOfLeaveInDays()).orElse(0);
				balance.incrementAndGet();
				int updatedBalance = currentBalance + balance.get();
				leaveAllocation.setNoOfLeaveInDays(updatedBalance);

				return leaveAllocationRepository.save(leaveAllocation);
			}).then();
		} else {
			return Mono.empty();
		}
	}

	private Mono<Void> createOrUpdateLeaveBalance(Integer userId, Integer leaveTypeId) {
		return leaveBalanceRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveBalance leaveBalance = new LeaveBalance();
			leaveBalance.setUserId(userId);
			leaveBalance.setLeaveId(leaveTypeId);
			leaveBalance.setBalanceLeave(0);
			return leaveBalanceRepository.save(leaveBalance);
		})).flatMap(leaveBalance -> updateLeaveBalanceForEarnedLeave(userId, leaveTypeId));
	}

	private Mono<Void> updateLeaveBalanceForEarnedLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());

		if (currentDate.equals(endOfMonth)) {
			AtomicInteger balance = new AtomicInteger(0);

			return leaveBalanceRepository.findByUserIdAndLeaveId(userId, leaveTypeId).flatMap(leaveBalance -> {
				int currentBalance = Optional.ofNullable(leaveBalance.getBalanceLeave()).orElse(0);
				balance.incrementAndGet();
				int updatedBalance = currentBalance + balance.get();
				leaveBalance.setBalanceLeave(updatedBalance);

				return leaveBalanceRepository.save(leaveBalance);
			}).then();
		} else {
			return Mono.empty();
		}
	}

	@Scheduled(cron = "0 0 0 1 1 ? *")
	public Mono<Void> updateCasualLeave() {
		return getAllUsers().flatMapSequential(user -> {
			return createOrUpdateLeaveAllocationForCasualLeave(user.getId(), 3)
					.then(createOrUpdateLeaveBalanceForCasualLeave(user.getId(), 3));
		}).then();
	}

	private Mono<Void> createOrUpdateLeaveAllocationForCasualLeave(Integer userId, Integer leaveTypeId) {
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveAllocation newLeaveAllocation = new LeaveAllocation();
			newLeaveAllocation.setUserId(userId);
			newLeaveAllocation.setLeaveId(leaveTypeId);
			newLeaveAllocation.setNoOfLeaveInDays(0);
			return leaveAllocationRepository.save(newLeaveAllocation);
		})).flatMap(leaveAllocation -> updateLeaveAllocationForCasualLeave(userId, leaveTypeId));
	}

	private Mono<Void> createOrUpdateLeaveBalanceForCasualLeave(Integer userId, Integer leaveTypeId) {
		return leaveBalanceRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveBalance leaveBalance = new LeaveBalance();
			leaveBalance.setUserId(userId);
			leaveBalance.setLeaveId(leaveTypeId);
			leaveBalance.setBalanceLeave(0);
			return leaveBalanceRepository.save(leaveBalance);
		})).flatMap(leaveBalance -> updateLeaveBalanceForCasualLeave(userId, leaveTypeId));
	}

	public Mono<Void> updateLeaveBalanceForCasualLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).flatMap(leaveBalance -> {
			int balance = Optional.ofNullable(leaveBalance.getBalanceLeave()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveBalance.setBalanceLeave(balance);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

	public Mono<Void> updateLeaveAllocationForCasualLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).flatMap(leaveBalance -> {
			int balance = Optional.ofNullable(leaveBalance.getNoOfLeaveInDays()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveBalance.setNoOfLeaveInDays(balance);
			return leaveAllocationRepository.save(leaveBalance).then();
		});
	}

	@Scheduled(cron = "0 0 0 1 1 ? *")
	public Mono<Void> updateMedicalLeave() {
		return getAllUsers().flatMapSequential(user -> {
			return createOrUpdateLeaveAllocationForMedicalLeave(user.getId(), 2)
					.then(createOrUpdateLeaveBalanceForMedicalLeave(user.getId(), 2));
		}).then();
	}

	private Mono<Void> createOrUpdateLeaveAllocationForMedicalLeave(Integer userId, Integer leaveTypeId) {
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveAllocation newLeaveAllocation = new LeaveAllocation();
			newLeaveAllocation.setUserId(userId);
			newLeaveAllocation.setLeaveId(leaveTypeId);
			newLeaveAllocation.setNoOfLeaveInDays(0);
			return leaveAllocationRepository.save(newLeaveAllocation);
		})).flatMap(leaveAllocation -> updateLeaveAllocationForMedicalLeave(userId, leaveTypeId));
	}

	private Mono<Void> createOrUpdateLeaveBalanceForMedicalLeave(Integer userId, Integer leaveTypeId) {
		return leaveBalanceRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveBalance leaveBalance = new LeaveBalance();
			leaveBalance.setUserId(userId);
			leaveBalance.setLeaveId(leaveTypeId);
			leaveBalance.setBalanceLeave(0);
			return leaveBalanceRepository.save(leaveBalance);
		})).flatMap(leaveBalance -> updateLeaveBalanceForMedicalLeave(userId, leaveTypeId));
	}

	public Mono<Void> updateLeaveBalanceForMedicalLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).flatMap(leaveBalance -> {
			int balance = Optional.ofNullable(leaveBalance.getBalanceLeave()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveBalance.setBalanceLeave(balance);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

	public Mono<Void> updateLeaveAllocationForMedicalLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).flatMap(leaveBalance -> {
			int balance = Optional.ofNullable(leaveBalance.getNoOfLeaveInDays()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveBalance.setNoOfLeaveInDays(balance);
			return leaveAllocationRepository.save(leaveBalance).then();
		});
	}

	@Scheduled(cron = "0 0 0 * * ?")
	public Mono<Void> updateLeaveForNewJoiners() {
		LocalDate currentDate = LocalDate.now();

		return getAllUsers().filter(user -> user.getJoiningDate().equals(currentDate)).switchIfEmpty(Mono.empty())
				.flatMapSequential(user -> leaveSubCategoryMasterService.getAllGeneralLeave()
						.flatMapSequential(leaveType -> createOrUpdateLeaveForNewJoinersAllocation(user.getId(),
								leaveType.getId(), user.getJoiningDate())
								.then(createOrUpdateLeaveForNewJoinersBalance(user.getId(), leaveType.getId(),
										user.getJoiningDate()))))
				.then();
	}

	private Mono<Void> createOrUpdateLeaveForNewJoinersAllocation(Integer userId, Integer leaveTypeId,
			LocalDate joiningDate) {
		AtomicInteger balanceHolder = new AtomicInteger(0);

		if (leaveTypeId == 1) {
			return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId)
					.switchIfEmpty(Mono.defer(() -> {
						LeaveAllocation newLeaveAllocation = new LeaveAllocation();
						newLeaveAllocation.setUserId(userId);
						newLeaveAllocation.setLeaveId(leaveTypeId);
						newLeaveAllocation.setNoOfLeaveInDays(0);
						return leaveAllocationRepository.save(newLeaveAllocation);
					})).then();
		} else if (leaveTypeId == 2 || leaveTypeId == 3) {
			LocalDate currentDate = LocalDate.now();
			int currentYear = currentDate.getYear();
			LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
			long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear) + 1;

			return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId)
					.switchIfEmpty(Mono.defer(() -> {
						LeaveAllocation newLeaveAllocation = new LeaveAllocation();
						newLeaveAllocation.setUserId(userId);
						newLeaveAllocation.setLeaveId(leaveTypeId);

						if (joiningDate.getYear() == currentYear) {
							if (months % 2 == 0) {
								balanceHolder.set((int) (months / 2));
							} else {
								balanceHolder.set((int) (months / 2) + 1);
							}
							newLeaveAllocation.setNoOfLeaveInDays(balanceHolder.get());
						}
						return leaveAllocationRepository.save(newLeaveAllocation);
					})).then();
		}
		return Mono.empty();
	}

	private Mono<Void> createOrUpdateLeaveForNewJoinersBalance(Integer userId, Integer leaveTypeId,
			LocalDate joiningDate) {
		AtomicInteger balanceHolder = new AtomicInteger(0);

		if (leaveTypeId == 1) {
			return leaveBalanceRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
				LeaveBalance leaveBalance = new LeaveBalance();
				leaveBalance.setUserId(userId);
				leaveBalance.setLeaveId(leaveTypeId);
				leaveBalance.setBalanceLeave(0);
				return leaveBalanceRepository.save(leaveBalance);
			})).then();
		} else if (leaveTypeId == 2 || leaveTypeId == 3) {
			LocalDate currentDate = LocalDate.now();
			int currentYear = currentDate.getYear();
			LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
			long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear) + 1;

			return leaveBalanceRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
				LeaveBalance leaveBalance = new LeaveBalance();
				leaveBalance.setUserId(userId);
				leaveBalance.setLeaveId(leaveTypeId);

				if (joiningDate.getYear() == currentYear) {
					if (months % 2 == 0) {
						balanceHolder.set((int) (months / 2));
					} else {
						balanceHolder.set((int) (months / 2) + 1);
					}
					leaveBalance.setBalanceLeave(balanceHolder.get());
				}
				return leaveBalanceRepository.save(leaveBalance);
			})).then();
		}
		return Mono.empty();
	}

}
