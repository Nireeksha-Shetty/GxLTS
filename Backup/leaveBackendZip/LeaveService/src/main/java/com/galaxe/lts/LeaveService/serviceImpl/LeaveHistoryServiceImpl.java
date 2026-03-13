package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;
import com.galaxe.lts.LeaveService.entity.LeaveLimit;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.entity.NegetiveLeaveConfig;
import com.galaxe.lts.LeaveService.entity.StatusMaster;
import com.galaxe.lts.LeaveService.repository.LeaveBalanceRepository;
import com.galaxe.lts.LeaveService.repository.LeaveHistoryRepository;
import com.galaxe.lts.LeaveService.repository.LeaveLimitRepository;
import com.galaxe.lts.LeaveService.repository.LeaveStatusRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.NegetiveLeaveConfigRepository;
import com.galaxe.lts.LeaveService.repository.StatusMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.HolidayResponse;
import com.galaxe.lts.LeaveService.responseModal.HolidayVO;
import com.galaxe.lts.LeaveService.responseModal.LeaveDeductionMessage;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.responseModal.UserProfileVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.LeaveHistoryService;
import com.galaxe.lts.LeaveService.service.LeaveLimitService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import ch.qos.logback.core.status.StatusManager;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveHistoryServiceImpl implements LeaveHistoryService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	LeaveHistoryRepository leaveHistoryRepository;

	@Autowired
	LeaveStatusRepository leaveStatusRepository;

	@Autowired
	StatusMasterRepository statusMasterRepository;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;

	@Autowired
	LeaveLimitRepository leaveLimitRepository;

	@Autowired
	NegetiveLeaveConfigRepository negetiveLeaveConfigRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<LeaveHistoryVO> addLeave(LeaveHistoryVO LeaveHistoryVO, String empCode, String roleName) {
		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		Mono<RoleResponse> roleResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "role/getRoleByName/" + roleName).retrieve()
				.bodyToMono(RoleResponse.class);

		return Mono.zip(userResponseMono, roleResponseMono).flatMap(tuple -> {
			UserResponse userResponse = tuple.getT1();
			RoleResponse roleResponse = tuple.getT2();

			if (userResponse != null && userResponse.getData() != null) {
				if (roleResponse != null && roleResponse.getData() != null) {

					UserProfileVO user = userResponse.getData();
					RoleVO role = roleResponse.getData();

					Mono<LeaveSubCategoryMaster> leaveSubCategoryMaster = leaveSubCategoryMasterRepository
							.findById(LeaveHistoryVO.getLeaveId());

					return leaveSubCategoryMaster.flatMap(a -> {
						if (a != null && a.getLeaveCategoryId() != null) {
							if (a.getLeaveCategoryId() == 1 || a.getLeaveCategoryId() == 3) {
								return addGeneralAndCompOffLeave(LeaveHistoryVO, user, role);
							} else {
								return addSpecialLeave(LeaveHistoryVO, user, role);
							}
						} else {
							LeaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
							return Mono.just(LeaveHistoryVO);
						}
					}).switchIfEmpty(Mono.defer(() -> {
						LeaveHistoryVO.setMessage("leaveType not found");
						return Mono.just(LeaveHistoryVO);
					}));
				} else {
					LeaveHistoryVO.setMessage("role doesn't exist");
					return Mono.just(LeaveHistoryVO);
				}
			} else {

				LeaveHistoryVO.setMessage("user doesn't exist");
				return Mono.just(LeaveHistoryVO);
			}
		});
	}

	@Override
	public Mono<LeaveHistoryVO> addNegetiveLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String role) {
		return getUser(empCode).flatMap(user -> {
			return leaveSubCategoryMasterRepository.findById(leaveHistoryVO.getLeaveId())
					.flatMap(leaveSubCategoryMaster -> {
						if (leaveSubCategoryMaster.getLeaveCategoryId() != null) {
							return getRoleByName(role).flatMap(roleVO -> {
								return fetchHolidaysAndCalculateExcludedDays(user.getLocation(),
										leaveHistoryVO.getFromDate(), leaveHistoryVO.getToDate())
										.flatMap(excludedDayCount -> {
											long noOfWorkingDays = calculateWorkingDays(leaveHistoryVO.getFromDate(),
													leaveHistoryVO.getToDate(), excludedDayCount);
											return deductEmployeeNegetiveLeaveBalance(user.getId(),
													leaveHistoryVO.getLeaveId(), roleVO.getId(), (int) noOfWorkingDays)
													.flatMap(leaveBalanceResult -> {
														if ("Insufficient negetive leave balance to apply this leave"
																.equals(leaveBalanceResult)) {
															leaveHistoryVO.setMessage(
																	"Insufficient negetive leave balance to apply this leave");
															return Mono.just(leaveHistoryVO);
														} else {
															leaveHistoryVO.setUserId(user.getId());
															leaveHistoryVO.setMessage("Leave applied successfully");
															leaveHistoryVO.setNoOfDays((int) noOfWorkingDays);

															LeaveHistory leaveHistory = commonMapper
																	.mapLeaveHistoryFromVO(leaveHistoryVO);

															leaveHistory.setCreatedBy(empCode);
															leaveHistory.setCreatedDate(LocalDateTime.now());
															leaveHistory.setLastModifiedBy(empCode);
															leaveHistory.setLastModifiedDate(LocalDateTime.now());

															return leaveHistoryRepository.save(leaveHistory)
																	.map(savedLeave -> leaveHistoryVO);
														}
													});
										});
							});
						} else {
							leaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
							return Mono.just(leaveHistoryVO);
						}
					}).switchIfEmpty(Mono.just(leaveHistoryVO));
		}).switchIfEmpty(Mono.just(leaveHistoryVO));
	}

	public Mono<String> deductEmployeeNegetiveLeaveBalance(Integer userId, Integer leaveId, Integer roleId,
			Integer noOfDays) {
		LOGGER.info("UserProfileServiceImpl: DeductEmployeeNegetiveLeaveBalance() Started");
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance - noOfDays;

			if (newBalance < 0) {
				return negetiveLeaveConfigRepository.findByLeaveIdAndRoleId(leaveId, roleId).flatMap(negetiveLimit -> {
					if (negetiveLimit.getNegativeAllowed() < Math.abs(newBalance)) {
						return Mono.just("Insufficient negetive leave balance to apply this leave");
					} else {
						leaveBalance.setBalanceLeave(newBalance);
						leaveBalance.setRemarks("Negative allocation");
						return leaveBalanceRepository.save(leaveBalance)
								.then(Mono.just("Leave balance updated successfully"));
					}
				});
			} else {
				leaveBalance.setBalanceLeave(newBalance);
				leaveBalance.setRemarks("Negative allocation");
				return leaveBalanceRepository.save(leaveBalance).then(Mono.just("Leave balance updated successfully"));
			}
		});
	}

	private Mono<UserProfileVO> getUser(String username) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + username)
				.retrieve().bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});
	}

	private Mono<RoleVO> getRoleByName(String roleName) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "role/getRoleByName/" + roleName)
				.retrieve().bodyToMono(RoleResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});
	}

	private Mono<LeaveHistoryVO> addGeneralAndCompOffLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user,
			RoleVO role) {
		String empLocation = user.getLocation();
		return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveHistoryVO.getFromDate(),
				leaveHistoryVO.getToDate()).flatMap(excludedDays -> {
					long noOfWorkingDays = calculateWorkingDays(leaveHistoryVO.getFromDate(),
							leaveHistoryVO.getToDate(), excludedDays);
					return DeductEmployeeLeaveBalance(user.getId(), role.getId(), leaveHistoryVO.getLeaveId(),
							(int) noOfWorkingDays).flatMap(leaveBalanceResult -> {
								if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult)) {
									leaveHistoryVO.setMessage("Insufficient leave balance to apply this leave");
									return Mono.just(leaveHistoryVO);
								} else {
									leaveHistoryVO.setUserId(user.getId());
									leaveHistoryVO.setMessage("Leave added successfully");
									leaveHistoryVO.setNoOfDays((int) noOfWorkingDays);
									LeaveHistory leaveHistory = commonMapper.mapLeaveHistoryFromVO(leaveHistoryVO);
									leaveHistory.setCreatedBy(user.getEmpCode());
									leaveHistory.setCreatedDate(LocalDateTime.now());
									leaveHistory.setLastModifiedBy(user.getEmpCode());
									leaveHistory.setLastModifiedDate(LocalDateTime.now());

									return leaveHistoryRepository.save(leaveHistory).flatMap(savedLeave -> {
										LeaveStatus leaveStatus = new LeaveStatus();
										leaveStatus.setLeaveId(savedLeave.getId());
										leaveStatus.setApproverId(leaveHistoryVO.getApproverId());
										leaveStatus.setStatusId(1);
										leaveStatus.setCreatedBy(user.getEmpCode());
										leaveStatus.setCreatedDate(LocalDateTime.now());
										leaveStatus.setLastModifiedBy(user.getEmpCode());
										leaveStatus.setLastModifiedDate(LocalDateTime.now());

										return leaveStatusRepository.save(leaveStatus).thenReturn(leaveHistoryVO);
									});
								}
							});
				});
	}

	private Mono<LeaveHistoryVO> addSpecialLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user, RoleVO role) {
		return leaveHistoryRepository.findByUserIdAndLeaveId(user.getId(), leaveHistoryVO.getLeaveId()).hasElement()
				.flatMap(exists -> {
					if (exists) {
						leaveHistoryVO.setMessage("You have already taken this leave");
						return Mono.just(leaveHistoryVO);
					} else {
						String empLocation = user.getLocation();
						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveHistoryVO.getFromDate(),
								leaveHistoryVO.getToDate()).flatMap(excludedDays -> {
									int noOfWorkingDays = (int) calculateWorkingDays(leaveHistoryVO.getFromDate(),
											leaveHistoryVO.getToDate(), excludedDays);

									return leaveLimitRepository
											.findByLeaveIdAndRoleId(leaveHistoryVO.getLeaveId(), role.getId())
											.flatMap(leaveLimit -> {
												int allocated = leaveLimit.getLimitAllowed();
												if (noOfWorkingDays > allocated) {
													leaveHistoryVO.setMessage(
															"Duration is greater than the duration allowed");
													return Mono.just(leaveHistoryVO);
												} else {
													leaveHistoryVO.setUserId(user.getId());
													leaveHistoryVO.setMessage("Leave added successfully");
													leaveHistoryVO.setNoOfDays(noOfWorkingDays);

													LeaveHistory leaveHistory = commonMapper
															.mapLeaveHistoryFromVO(leaveHistoryVO);
													leaveHistory.setCreatedBy(user.getEmpCode());
													leaveHistory.setCreatedDate(LocalDateTime.now());
													leaveHistory.setLastModifiedBy(user.getEmpCode());
													leaveHistory.setLastModifiedDate(LocalDateTime.now());

													return leaveHistoryRepository.save(leaveHistory)
															.flatMap(savedLeave -> {
																LeaveStatus leaveStatus = new LeaveStatus();
																leaveStatus.setLeaveId(savedLeave.getId());
																leaveStatus
																		.setApproverId(leaveHistoryVO.getApproverId());
																leaveStatus.setStatusId(1);
																leaveStatus.setCreatedBy(user.getEmpCode());
																leaveStatus.setCreatedDate(LocalDateTime.now());
																leaveStatus.setLastModifiedBy(user.getEmpCode());
																leaveStatus.setLastModifiedDate(LocalDateTime.now());

																return leaveStatusRepository.save(leaveStatus)
																		.thenReturn(leaveHistoryVO);
															});
												}
											});
								});
					}
				});
	}

	private Mono<Long> fetchHolidaysAndCalculateExcludedDays(String empLocation, LocalDate fromDate, LocalDate toDate) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "holiday/get-holidays-by-location/" + empLocation).retrieve()
				.bodyToMono(HolidayResponse.class).map(holidayResponse -> {
					List<HolidayVO> holidays = holidayResponse.getData();
					long excludedDays = holidays.stream()
							.filter(holiday -> holiday.getHolidayDate().isAfter(fromDate.minusDays(1))
									&& holiday.getHolidayDate().isBefore(toDate.plusDays(1)))
							.count();
					return excludedDays;
				});
	}

	private long calculateWorkingDays(LocalDate fromDate, LocalDate toDate, long excludedDays) {
		long workingDays = 0;
		LocalDate currentDate = fromDate;
		while (!currentDate.isAfter(toDate)) {
			if (currentDate.getDayOfWeek() != DayOfWeek.SATURDAY && currentDate.getDayOfWeek() != DayOfWeek.SUNDAY) {
				workingDays++;
			}
			currentDate = currentDate.plusDays(1);
		}
		return workingDays - excludedDays;
	}

	public Mono<String> DeductEmployeeLeaveBalance(Integer userId, Integer roleId, Integer leaveId, int noOfDays) {
		LOGGER.info("UserProfileServiceImpl : DeductEmployeeLeaveBalance() Started");
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance - noOfDays;
			if (newBalance < 0) {
				return Mono.just("Insufficient leave balance to apply this leave");
			} else {
				leaveBalance.setBalanceLeave(newBalance);
				leaveBalance.setRemarks("Normal allocation");
				return leaveBalanceRepository.save(leaveBalance).then(Mono.just("Leave balance updated successfully"));
			}
		});
	}

//	@Override
//	public Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVO) {
//		return Flux.fromIterable(leaveHistoryVO)
//				.flatMap(leaveVO -> leaveHistoryRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					if (leave.getFromDate().isBefore(LocalDate.now()) && (leaveStatusRepository.findByLeaveId(leave.getId()).getStatusId() == 1))
//						{
//						leaveStatusRepository.findByLeaveId(leave.getId()).flatMap(leave -> leave.setStausId(4); leave.setUserComment(leaveHistoryVO.getUserComment))
//						}
//					
//					
//									return leaveHistoryRepository.save(leave).flatMap(updatedLeave -> {
//										LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(updatedLeave);
//										updatedLeaveVO.setMessage("Leave canceled successfully");
//										return Mono.just(updatedLeaveVO);
//									});
//								});
//					} else {
//						leaveStatusRepository.findByLeaveId(leave.getId()).flatMap(leave -> leave.setStausId(4); leave.setUserComment(leaveHistoryVO.getUserComment))
//
//
//						return leaveRepository.save(leave).flatMap(updatedLeave -> {
//							LeaveVO updatedLeaveVO = commonMapper.mapLeaveFromBO(updatedLeave);
//							updatedLeaveVO.setMessage("Leave canceled successfully");
//
//							return webClientBuilder.build().get()
//									.uri(Constants.USER_SERVICE_URL + "user/addEmployeeLeaveBalance/"
//											+ leave.getUserId() + "/" + leave.getLeaveTypeId() + "/"
//											+ leave.getNoOfDays())
//									.retrieve().toBodilessEntity().thenReturn(updatedLeaveVO);
//						});
//					}
//				}));
//
//	}

	@Override
	public Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode) {
		System.out.println("hjj");
		return Flux.fromIterable(leaveHistoryVOList).flatMap(leaveVO -> leaveHistoryRepository.findById(leaveVO.getId())
				.flatMap(leave -> leaveStatusRepository.findByLeaveId(leave.getId()).flatMap(leaveStatus -> {
					System.out.println(leaveStatus.getId());
					if (leave.getFromDate().isAfter(LocalDate.now()) && leaveStatus.getStatusId() == 1) {
						System.out.println("enetered 1");
						leaveStatus.setStatusId(4);
						leaveStatus.setUserComment(leaveVO.getUserComment());
						return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
							LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
							updatedLeaveVO.setMessage("Leave canceled successfully");
							return Mono.just(updatedLeaveVO);
						}).flatMap(updatedLeaveVO -> {
							return webClientBuilder.build().get()
									.uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empcode).retrieve()
									.bodyToMono(UserResponse.class).flatMap(userResponse -> {
										UserProfileVO user = userResponse.getData();
										return addEmployeeLeaveBalance(leave.getLeaveId(), user.getId(),
												leave.getNoOfDays()).thenReturn(updatedLeaveVO);
									});
						});
					} else if (leave.getFromDate().isBefore(LocalDate.now()) && leaveStatus.getStatusId() == 1) {
						System.out.println("enetered 2");
						leaveStatus.setStatusId(4);
						leaveStatus.setUserComment(leaveVO.getUserComment());
						return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
							LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
							updatedLeaveVO.setMessage("Leave canceled successfully");
							return Mono.just(updatedLeaveVO);
						});
					} else {
						LeaveHistoryVO leaveHistory = new LeaveHistoryVO();
						leaveHistory.setMessage("Leave cannot be canceled");
						return Mono.just(leaveHistory);
					}
				})).switchIfEmpty(Mono.defer(() -> {
					LeaveHistoryVO leave = new LeaveHistoryVO();
					leave.setMessage("Leave status not found");
					return Mono.just(leave);
				}))).switchIfEmpty(Mono.defer(() -> {
					LeaveHistoryVO leaveVO = new LeaveHistoryVO();
					leaveVO.setMessage("Leave not found");
					return Mono.just(leaveVO);
				}));
	}

	private Mono<Void> addEmployeeLeaveBalance(Integer leaveId, Integer userId, Integer noOfDays) {
		System.out.println("Entered33");
		LOGGER.info("UserProfileServiceImpl : DeductEmployeeLeaveBalance() Started");
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance + noOfDays;
			System.out.println("newBalance"+ newBalance);
			leaveBalance.setBalanceLeave(newBalance);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

	@Override
	public Flux<LeaveHistoryVO> getAllLeaveOfUser(String empcode) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empcode)
				.retrieve().bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return leaveHistoryRepository.findByUserId(user.getId()).flatMap(leaveHistory -> {
							return leaveStatusRepository.findByLeaveId(leaveHistory.getId()).flatMap(leaveStatus -> {
								return statusMasterRepository.findById(leaveStatus.getStatusId())
										.flatMap(statusMaster -> {
											return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId())
													.map(leaveSubCategory -> {
														LeaveHistoryVO leaveHistoryVO = commonMapper
																.mapLeaveHistoryFromBO(leaveHistory);
														leaveHistoryVO.setLeaveSubCategory(
																leaveSubCategory.getLeaveSubCategory());
														leaveHistoryVO.setLeaveStatus(statusMaster.getStatusName());
														return leaveHistoryVO;
													});
										});
							});
						}).sort(Comparator.comparing(LeaveHistoryVO::getId).reversed());
					} else {
						return Flux.empty();
					}
				});
	}

}
