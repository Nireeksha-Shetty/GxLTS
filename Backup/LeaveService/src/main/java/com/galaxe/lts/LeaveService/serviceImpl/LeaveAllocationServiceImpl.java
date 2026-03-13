package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Month;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.LeaveAllocationVO;
import com.galaxe.lts.LeaveService.entity.LeaveAllocation;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;
import com.galaxe.lts.LeaveService.repository.LeaveAllocationRepository;
import com.galaxe.lts.LeaveService.repository.LeaveBalanceRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.UserProfileVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.responseModal.UserResponseList;
import com.galaxe.lts.LeaveService.service.LeaveAllocationService;
import com.galaxe.lts.LeaveService.service.LeaveSubCategoryMasterService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveAllocationServiceImpl implements LeaveAllocationService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveAllocationRepository leaveAllocationRepository;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;

	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	LeaveSubCategoryMasterService leaveSubCategoryMasterService;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Flux<LeaveAllocationVO> getLeaveAllocationByEmpCode(String empCode) {
		LOGGER.info("LeaveAllocationServiceImpl: getLeaveAlloactionByEmpCode() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					UserProfileVO user = userResponse.getData();
					return leaveAllocationRepository.findByUserId(user.getId()).flatMap(leave -> {
						return leaveSubCategoryMasterRepository.findById(leave.getLeaveId())
								.map(leaveSubCategoryMaster -> {
									LeaveAllocationVO leaveAllocationVO = commonMapper.mapLeaveAlloactionFromBO(leave);
									leaveAllocationVO.setLeaveType(leaveSubCategoryMaster.getLeaveSubCategory());
									return leaveAllocationVO;
								});
					});
				}).sort(Comparator.comparing(LeaveAllocationVO::getId)).doFinally(signalType -> {
					LOGGER.info("LeaveAllocationServiceImpl: getLeaveAlloactionByEmpCode() Completed");
				});
	}

	@Override
	public Flux<LeaveAllocationVO> getAllLeaveConsumedByEmpCode(String empCode) {
		LOGGER.info("LeaveAllocationServiceImpl: getAllLeaveConsumedByEmpCode() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					UserProfileVO user = userResponse.getData();
					return leaveAllocationRepository.findByUserId(user.getId()).flatMap(leave -> {
						return leaveSubCategoryMasterRepository.findById(leave.getLeaveId())
								.map(leaveSubCategoryMaster -> {
									LeaveAllocationVO leaveAllocationVO = commonMapper.mapLeaveAlloactionFromBO(leave);
									leaveAllocationVO.setLeaveType(leaveSubCategoryMaster.getLeaveSubCategory());
									return leaveAllocationVO;
								});
					});
				}).groupBy(LeaveAllocationVO::getLeaveType).flatMap(group -> group.reduce((leaveType1, leaveType2) -> {
					leaveType1.setNoOfLeaveInDays(leaveType1.getNoOfLeaveInDays() + leaveType2.getNoOfLeaveInDays());
					return leaveType1;
				})).sort(Comparator.comparing(LeaveAllocationVO::getId)).doFinally(signalType -> {
					LOGGER.info("LeaveAllocationServiceImpl: getAllLeaveConsumedByEmpCode() Completed");
				});

	}

//	private final AtomicBoolean executed = new AtomicBoolean(false);
//
//	@Scheduled(fixedDelay = 5000)
//	public void scheduledUpdateEarnedLeaveBalance() {
//	    System.out.println("Entered 1");
//
//	    if (executed.compareAndSet(false, true)) {
//	    	updateMedicalLeaveBalance().subscribe();
//
//	    }
//	}

//	@Scheduled(fixedDelay = 5000, initialDelay = 5000)
	@Scheduled(cron = "0 0 0 L * ?")
	public Mono<Void> updateEarnedLeaveBalance() {
		return getAllUsers().switchIfEmpty(Mono.empty()).flatMapSequential(user -> {
			return createOrUpdateEarnedLeaveAllocation(user.getId(), 1)
					.then(createOrUpdateEarnedLeaveBalance(user.getId(), 1));
		}).then();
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

	private Mono<Void> createOrUpdateEarnedLeaveAllocation(Integer userId, Integer leaveTypeId) {
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveAllocation newLeaveAllocation = new LeaveAllocation();
			newLeaveAllocation.setUserId(userId);
			newLeaveAllocation.setLeaveId(leaveTypeId);
			newLeaveAllocation.setNoOfLeaveInDays(0);
			newLeaveAllocation.setCreatedDate(LocalDateTime.now());
			return leaveAllocationRepository.save(newLeaveAllocation);
		})).flatMap(leaveAllocation -> updateLeaveAllocationForEarnedLeave(userId, leaveTypeId));
	}

	private Mono<Void> updateLeaveAllocationForEarnedLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
//		LocalDate endOfMonth = LocalDate.now();
		if (currentDate.equals(endOfMonth)) {
			AtomicInteger balance = new AtomicInteger(0);
			return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).flatMap(leaveAllocation -> {
				int currentBalance = Optional.ofNullable(leaveAllocation.getNoOfLeaveInDays()).orElse(0);
				balance.incrementAndGet();
				int updatedBalance = currentBalance + balance.get();
				leaveAllocation.setNoOfLeaveInDays(updatedBalance);
				leaveAllocation.setLastModifiedDate(LocalDateTime.now());
				return leaveAllocationRepository.save(leaveAllocation);
			}).then();
		} else {
			return Mono.empty();
		}
	}

	private Mono<Void> createOrUpdateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).switchIfEmpty(Mono.defer(() -> {
			LeaveBalance newLeaveBalance = new LeaveBalance();
			newLeaveBalance.setUserId(userId);
			newLeaveBalance.setLeaveId(leaveTypeId);
			newLeaveBalance.setBalanceLeave(0);
			newLeaveBalance.setCreatedDate(LocalDateTime.now());
			return leaveBalanceRepository.save(newLeaveBalance);
		})).flatMap(leaveAllocation -> updateLeaveBalanceForEarnedLeave(userId, leaveTypeId));
	}

	private Mono<Void> updateLeaveBalanceForEarnedLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
//		LocalDate endOfMonth = LocalDate.now();
		if (currentDate.equals(endOfMonth)) {
			AtomicInteger balance = new AtomicInteger(0);
			return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).flatMap(leaveBalance -> {
				int currentBalance = Optional.ofNullable(leaveBalance.getBalanceLeave()).orElse(0);
				balance.incrementAndGet();
				int updatedBalance = currentBalance + balance.get();
				leaveBalance.setBalanceLeave(updatedBalance);
				leaveBalance.setLastModifiedDate(LocalDateTime.now());
				return leaveBalanceRepository.save(leaveBalance);
			}).then();
		} else {
			return Mono.empty();
		}
	}

//	@Scheduled(fixedDelay = 5000, initialDelay = 5000)
	@Scheduled(cron = "0 0 0 1 1 ?")
	public Mono<Void> updateCasualLeaveBalance() {
		return getAllUsers().switchIfEmpty(Mono.empty()).flatMapSequential(user -> {
			return createOrUpdateCasualLeaveAllocation(user.getId(), 3)
					.then(createOrUpdateCasualLeaveBalance(user.getId(), 3));
		}).then();
	}

	private Mono<Void> createOrUpdateCasualLeaveAllocation(Integer userId, Integer leaveTypeId) {
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveAllocation newLeaveAllocation = new LeaveAllocation();
			newLeaveAllocation.setUserId(userId);
			newLeaveAllocation.setLeaveId(leaveTypeId);
			newLeaveAllocation.setNoOfLeaveInDays(0);
			newLeaveAllocation.setCreatedDate(LocalDateTime.now());
			return leaveAllocationRepository.save(newLeaveAllocation);
		})).flatMap(leaveAllocation -> updateLeaveAllocationForCasualLeave(userId, leaveTypeId));
	}

	private Mono<Void> createOrUpdateCasualLeaveBalance(Integer userId, Integer leaveTypeId) {
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).switchIfEmpty(Mono.defer(() -> {
			LeaveBalance newLeaveBalance = new LeaveBalance();
			newLeaveBalance.setUserId(userId);
			newLeaveBalance.setLeaveId(leaveTypeId);
			newLeaveBalance.setBalanceLeave(0);
			newLeaveBalance.setCreatedDate(LocalDateTime.now());
			return leaveBalanceRepository.save(newLeaveBalance);
		})).flatMap(leaveAllocation -> updateLeaveBalanceForCasualLeave(userId, leaveTypeId));
	}

	public Mono<Void> updateLeaveAllocationForCasualLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
//		LocalDate currentDate = LocalDate.of(2024, 01, 01);
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).flatMap(leaveAllocation -> {
			int balance = Optional.ofNullable(leaveAllocation.getNoOfLeaveInDays()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveAllocation.setLastModifiedDate(LocalDateTime.now());
			leaveAllocation.setNoOfLeaveInDays(balance);
			return leaveAllocationRepository.save(leaveAllocation).then();
		});
	}

	public Mono<Void> updateLeaveBalanceForCasualLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
//		LocalDate currentDate = LocalDate.of(2024, 01, 01);
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).flatMap(leaveBalance -> {
			int balance = Optional.ofNullable(leaveBalance.getBalanceLeave()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveBalance.setLastModifiedDate(LocalDateTime.now());
			leaveBalance.setBalanceLeave(balance);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

//	@Scheduled(fixedDelay = 5000, initialDelay = 5000)
	@Scheduled(cron = "0 0 0 1 1 ?")
	public Mono<Void> updateMedicalLeaveBalance() {
		return getAllUsers().switchIfEmpty(Mono.empty()).flatMapSequential(user -> {
			return createOrUpdateMedicalLeaveAllocation(user.getId(), 2)
					.then(createOrUpdateMedicalLeaveBalance(user.getId(), 2));
		}).then();
	}

	private Mono<Void> createOrUpdateMedicalLeaveAllocation(Integer userId, Integer leaveTypeId) {
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).switchIfEmpty(Mono.defer(() -> {
			LeaveAllocation newLeaveAllocation = new LeaveAllocation();
			newLeaveAllocation.setUserId(userId);
			newLeaveAllocation.setLeaveId(leaveTypeId);
			newLeaveAllocation.setNoOfLeaveInDays(0);
			newLeaveAllocation.setCreatedDate(LocalDateTime.now());
			return leaveAllocationRepository.save(newLeaveAllocation);
		})).flatMap(leaveAllocation -> updateLeaveAllocationForMedicalLeave(userId, leaveTypeId));
	}

	private Mono<Void> createOrUpdateMedicalLeaveBalance(Integer userId, Integer leaveTypeId) {
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).switchIfEmpty(Mono.defer(() -> {
			LeaveBalance newLeaveBalance = new LeaveBalance();
			newLeaveBalance.setUserId(userId);
			newLeaveBalance.setLeaveId(leaveTypeId);
			newLeaveBalance.setBalanceLeave(0);
			newLeaveBalance.setCreatedDate(LocalDateTime.now());
			return leaveBalanceRepository.save(newLeaveBalance);
		})).flatMap(leaveAllocation -> updateLeaveBalanceForMedicalLeave(userId, leaveTypeId));
	}

	public Mono<Void> updateLeaveAllocationForMedicalLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
//		LocalDate currentDate = LocalDate.of(2024, 01, 01);
		return leaveAllocationRepository.findByUserIdAndLeaveId(userId, leaveTypeId).flatMap(leaveAllocation -> {
			int balance = Optional.ofNullable(leaveAllocation.getNoOfLeaveInDays()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveAllocation.setLastModifiedDate(LocalDateTime.now());
			leaveAllocation.setNoOfLeaveInDays(balance);
			return leaveAllocationRepository.save(leaveAllocation).then();
		});
	}

	public Mono<Void> updateLeaveBalanceForMedicalLeave(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
//		LocalDate currentDate = LocalDate.of(2024, 01, 01);
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).flatMap(leaveBalance -> {
			int balance = Optional.ofNullable(leaveBalance.getBalanceLeave()).orElse(0);
			if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
				balance = 6;
			}
			leaveBalance.setLastModifiedDate(LocalDateTime.now());
			leaveBalance.setBalanceLeave(balance);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

//	@Scheduled(fixedDelay = 5000, initialDelay = 5000)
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
						newLeaveAllocation.setCreatedDate(LocalDateTime.now());
						newLeaveAllocation.setLastModifiedDate(LocalDateTime.now());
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
							newLeaveAllocation.setLastModifiedDate(LocalDateTime.now());
							newLeaveAllocation.setCreatedDate(LocalDateTime.now());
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
			return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).switchIfEmpty(Mono.defer(() -> {
				LeaveBalance leaveBalance = new LeaveBalance();
				leaveBalance.setUserId(userId);
				leaveBalance.setLeaveId(leaveTypeId);
				leaveBalance.setBalanceLeave(0);
				leaveBalance.setCreatedDate(LocalDateTime.now());
				leaveBalance.setLastModifiedDate(LocalDateTime.now());
				return leaveBalanceRepository.save(leaveBalance);
			})).then();
		} else if (leaveTypeId == 2 || leaveTypeId == 3) {
			LocalDate currentDate = LocalDate.now();
			int currentYear = currentDate.getYear();
			LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
			long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear) + 1;

			return leaveBalanceRepository.findByLeaveIdAndUserId(leaveTypeId, userId).switchIfEmpty(Mono.defer(() -> {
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
				leaveBalance.setLastModifiedDate(LocalDateTime.now());
				leaveBalance.setCreatedDate(LocalDateTime.now());
				return leaveBalanceRepository.save(leaveBalance);
			})).then();
		}
		return Mono.empty();
	}

}
