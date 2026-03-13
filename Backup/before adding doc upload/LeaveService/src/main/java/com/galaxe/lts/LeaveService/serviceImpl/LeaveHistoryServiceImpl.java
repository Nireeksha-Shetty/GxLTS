package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import com.galaxe.lts.LeaveService.domain.*;
import com.galaxe.lts.LeaveService.entity.*;
import com.galaxe.lts.LeaveService.repository.*;
import com.galaxe.lts.LeaveService.responseModal.*;
import com.galaxe.lts.LeaveService.responseModal.SystemConfigVO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.service.LeaveHistoryService;
import com.galaxe.lts.LeaveService.service.LeaveLimitService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import ch.qos.logback.core.status.StatusManager;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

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
	LopConfigRepository lopConfigRepository;

	@Autowired
	LeaveStatusRepository leaveStatusRepository;

	@Autowired
	StatusMasterRepository statusMasterRepository;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;

	@Autowired
	LeaveAllocationRepository leaveAllocationRepository;

	@Autowired
	LeaveLimitRepository leaveLimitRepository;

	@Autowired
	NegetiveLeaveConfigRepository negetiveLeaveConfigRepository;

	@Autowired
	CommonMapper commonMapper;

	@Autowired
	WorkFromHomeHistoryRepository workFromHomeHistoryRepository;

	@Autowired
	ColorCodesRepository colorCodesRepository;

	@Override
	public Mono<LeaveHistoryVO> addLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String roleName) {
		LOGGER.info("LeaveHistoryServiceImpl: addLeave() Started");

		return Mono.zip(
				webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
						.bodyToMono(UserResponse.class).map(UserResponse::getData),

				webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/"
								+ leaveHistoryVO.getEmpCode())
						.retrieve().bodyToMono(UserResponse.class).map(UserResponse::getData),

				webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-role-by-name/" + roleName).retrieve()
						.bodyToMono(RoleResponse.class).map(RoleResponse::getData))
				.flatMap(tuple -> {
					UserProfileVO user1 = tuple.getT1();
					UserProfileVO user2 = tuple.getT2();
					RoleVO role = tuple.getT3();

					if (user1 != null && user2 != null && role != null) {
						List<Integer> satisfyingStatusIds = new ArrayList<>();

						return leaveHistoryRepository.findByUserId(user2.getId()).filter(
								existingLeave -> !(existingLeave.getToDate().isBefore(leaveHistoryVO.getFromDate())
										|| existingLeave.getFromDate().isAfter(leaveHistoryVO.getToDate())))
								.flatMap(existingLeave -> leaveStatusRepository.findByLeaveId(existingLeave.getId())
										.filter(leaveStatus -> leaveStatus.getStatusId() != 8).collectList())
								.flatMap(filteredLeaveStatusList -> {
									List<LeaveStatus> latestLeaveStatusList = filteredLeaveStatusList.stream()
											.max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
											.map(Collections::singletonList).orElseGet(Collections::emptyList);

									if (!latestLeaveStatusList.isEmpty()
											&& (latestLeaveStatusList.get(0).getStatusId() == 1
													|| latestLeaveStatusList.get(0).getStatusId() == 2
													|| latestLeaveStatusList.get(0).getStatusId() == 5
													|| latestLeaveStatusList.get(0).getStatusId() == 7)) {
										satisfyingStatusIds.add(latestLeaveStatusList.get(0).getId());
									}

									return Mono.just(satisfyingStatusIds);
								}).collectList().flatMap(collectedSatisfyingStatusIds -> {
									boolean allListsEmpty = collectedSatisfyingStatusIds.stream()
											.allMatch(List::isEmpty);

									if (allListsEmpty) {
										return processLeave(leaveHistoryVO, user1, user2, role)
												.switchIfEmpty(Mono.just(leaveHistoryVO));
									} else {

										leaveHistoryVO.setMessage("Leave with coinciding dates already exists");
										return Mono.just(leaveHistoryVO);
									}
								}).single().cast(LeaveHistoryVO.class);

					} else {
						leaveHistoryVO.setMessage("Invalid user or role information");
						return Mono.just(leaveHistoryVO);
					}
				}).doFinally(signalType -> {
					LOGGER.info("LeaveHistoryServiceImpl: addLeave() Completed");
				});
	}

	private Mono<LeaveHistoryVO> processLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1, UserProfileVO user2,
			RoleVO role) {
		return leaveSubCategoryMasterRepository.findById(leaveHistoryVO.getLeaveId()).flatMap(leaveSubCategory -> {
			if (leaveSubCategory != null && leaveSubCategory.getLeaveCategoryId() != null) {
				if (leaveSubCategory.getLeaveCategoryId() == 1 || leaveSubCategory.getLeaveCategoryId() == 3) {
					if(leaveSubCategory.getId()==4) {
						return addLOPLeave(leaveHistoryVO, user1, user2, role);
					}
					else {
						return addGeneralAndCompOffLeave(leaveHistoryVO, user1, user2, role);						
					}
				} else {
					return addSpecialLeave(leaveHistoryVO, user1, user2, role);
				}
			} else {
				leaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
				return Mono.just(leaveHistoryVO);
			}
		}).switchIfEmpty(Mono.defer(() -> {
			leaveHistoryVO.setMessage("leaveType not found");
			return Mono.just(leaveHistoryVO);
		}));
	}

	private Flux<LeaveStatus> saveLeaveStatusForApprovers(List<Integer> approverIds, int approverLevel,
			LeaveHistory savedLeave, Integer userId) {
		return Flux.fromIterable(approverIds).concatMap(approverId -> {
			LeaveStatus leaveStatus = new LeaveStatus();
			leaveStatus.setLeaveId(savedLeave.getId());
			leaveStatus.setApproverLevel(approverLevel);
			leaveStatus.setApproverId(approverId);
			leaveStatus.setStatusId(approverLevel == 1 ? 1 : 8);
			leaveStatus.setCreatedBy(userId);
			leaveStatus.setCreatedDate(LocalDateTime.now());
			leaveStatus.setLastModifiedBy(userId);
			leaveStatus.setLastModifiedDate(LocalDateTime.now());
			return leaveStatusRepository.save(leaveStatus);
		});
	}

	@Override
	public Mono<LeaveHistoryVO> addNegetiveLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String role) {
		LOGGER.info("LeaveHistoryServiceImpl: addNegetiveLeave() Started");

		List<Integer> satisfyingStatusIds = new ArrayList<>();
		Mono<UserProfileVO> user2Details = getUser(leaveHistoryVO.getEmpCode());

		return getUser(empCode).flatMap(user -> {
			return user2Details.flatMap(user2 -> {
				return leaveHistoryRepository.findByUserId(user2.getId())
						.filter(existingLeave -> !(existingLeave.getToDate().isBefore(leaveHistoryVO.getFromDate())
								|| existingLeave.getFromDate().isAfter(leaveHistoryVO.getToDate())))
						.flatMap(existingLeave -> leaveStatusRepository.findByLeaveId(existingLeave.getId())
								.filter(leaveStatus -> leaveStatus.getStatusId() != 8).collectList())
						.flatMap(filteredLeaveStatusList -> {
							List<LeaveStatus> latestLeaveStatusList = filteredLeaveStatusList.stream()
									.max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
									.map(Collections::singletonList).orElseGet(Collections::emptyList);

							if (!latestLeaveStatusList.isEmpty() && (latestLeaveStatusList.get(0).getStatusId() == 1
									|| latestLeaveStatusList.get(0).getStatusId() == 2
									|| latestLeaveStatusList.get(0).getStatusId() == 5
									|| latestLeaveStatusList.get(0).getStatusId() == 7)) {
								satisfyingStatusIds.add(latestLeaveStatusList.get(0).getId());
							}

							return Mono.just(satisfyingStatusIds);
						}).collectList().flatMap(collectedSatisfyingStatusIds -> {
							boolean allListsEmpty = collectedSatisfyingStatusIds.stream().allMatch(List::isEmpty);

							if (!allListsEmpty) {
								leaveHistoryVO.setMessage("Leave with coinciding dates already exists");
								return Mono.just(leaveHistoryVO);
							} else {
								return leaveSubCategoryMasterRepository.findById(leaveHistoryVO.getLeaveId())
										.flatMap(leaveSubCategoryMaster -> {
											if (leaveSubCategoryMaster.getLeaveCategoryId() != null) {
												return getRoleByName(role).flatMap(roleVO -> {

													return calculateWorkingDays(user2.getEmpCode(),
															leaveHistoryVO.getFromDate(), leaveHistoryVO.getToDate())                                                   
															.flatMap(
																	noOfWorkingDays -> deductEmployeeNegetiveLeaveBalance(
																			user2.getId(), user.getId(),  leaveHistoryVO.getLeaveId(),
																			roleVO.getId(), noOfWorkingDays)
																			.flatMap(leaveBalanceResult -> {
																				if ("Insufficient negetive leave balance to apply this leave"
																						.equals(leaveBalanceResult)) {
																					leaveHistoryVO.setMessage(
																							"Insufficient negetive leave balance to apply this leave");
																					return Mono.just(leaveHistoryVO);
																				} else {
																					leaveHistoryVO
																							.setUserId(user2.getId());
																					leaveHistoryVO.setMessage(
																							"Leave applied successfully");
																					leaveHistoryVO.setNoOfDays(
																							(int) noOfWorkingDays);

																					LeaveHistory leaveHistory = commonMapper
																							.mapLeaveHistoryFromVO(
																									leaveHistoryVO);

																					leaveHistory
																							.setCreatedBy(user.getId());
																					leaveHistory.setCreatedDate(
																							LocalDateTime.now());
																					leaveHistory.setLastModifiedBy(
																							user.getId());
																					leaveHistory.setLastModifiedDate(
																							LocalDateTime.now());

																					return leaveHistoryRepository
																							.save(leaveHistory)
																							.flatMap(savedLeave -> {
																								leaveHistoryVO.setId(
																										savedLeave
																												.getId());
																								Flux<LeaveStatus> leaveStatusFlux = Flux
																										.empty();

																								if (leaveHistoryVO
																										.getManagerId() != null) {
																									leaveStatusFlux = saveLeaveStatusForApprovers(
																											leaveHistoryVO
																													.getManagerId(),
																											1,
																											savedLeave,
																											user.getId());
																								}

																								if (leaveHistoryVO
																										.getAccountHeadId() != null) {
																									leaveStatusFlux = leaveStatusFlux
																											.concatWith(
																													saveLeaveStatusForApprovers(
																															leaveHistoryVO
																																	.getAccountHeadId(),
																															2,
																															savedLeave,
																															user.getId()));
																								}

																								if (leaveHistoryVO
																										.getIndiaHeadId() != null) {
																									leaveStatusFlux = leaveStatusFlux
																											.concatWith(
																													saveLeaveStatusForApprovers(
																															leaveHistoryVO
																																	.getIndiaHeadId(),
																															3,
																															savedLeave,
																															user.getId()));
																								}

																								if (leaveHistoryVO
																										.getHrHeadId() != null) {
																									leaveStatusFlux = leaveStatusFlux
																											.concatWith(
																													saveLeaveStatusForApprovers(
																															leaveHistoryVO
																																	.getHrHeadId(),
																															4,
																															savedLeave,
																															user.getId()));
																								}

																								return leaveStatusFlux
																										.then(Mono.just(
																												leaveHistoryVO));
																							});
																				}
																			}));
												});
											} else {
												leaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
												return Mono.just(leaveHistoryVO);
											}
										}).switchIfEmpty(Mono.just(leaveHistoryVO));
							}
						}).single().cast(LeaveHistoryVO.class);
			}).switchIfEmpty(Mono.just(leaveHistoryVO));
		}).switchIfEmpty(Mono.just(leaveHistoryVO)).doFinally(signalType -> {
			LOGGER.info("LeaveHistoryServiceImpl: addNegetiveLeave() Completed");
		});
	}

	public Mono<String> deductEmployeeNegetiveLeaveBalance(Integer userId,Integer applierId, Integer leaveId, Integer roleId,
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
						leaveBalance.setLastModifiedBy(applierId);
						leaveBalance.setLastModifiedDate(LocalDateTime.now());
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
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + username).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});
	}

	private Mono<RoleVO> getRoleByName(String roleName) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "/api/user/get-role-by-name/" + roleName)
				.retrieve().bodyToMono(RoleResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});
	}

	private Mono<LeaveHistoryVO> addGeneralAndCompOffLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1,
			UserProfileVO user2, RoleVO role) {
		String empLocation = user2.getLocation();
		return calculateWorkingDays(user2.getEmpCode(), leaveHistoryVO.getFromDate(), leaveHistoryVO.getToDate())
				.flatMap(noOfWorkingDays -> DeductEmployeeLeaveBalance(user2.getId(), user1.getId(), role.getId(),
						leaveHistoryVO.getLeaveId(), noOfWorkingDays).flatMap(leaveBalanceResult -> {
							if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult)) {
								leaveHistoryVO.setMessage("Insufficient leave balance to apply this leave");
								return Mono.just(leaveHistoryVO);
							} else {
								leaveHistoryVO.setUserId(user2.getId());
								leaveHistoryVO.setMessage("Leave applied successfully");
								leaveHistoryVO.setNoOfDays(noOfWorkingDays);
								LeaveHistory leaveHistory = commonMapper.mapLeaveHistoryFromVO(leaveHistoryVO);
								leaveHistory.setCreatedBy(user1.getId());
								leaveHistory.setCreatedDate(LocalDateTime.now());
								leaveHistory.setLastModifiedBy(user1.getId());
								leaveHistory.setLastModifiedDate(LocalDateTime.now());

								return leaveHistoryRepository.save(leaveHistory).flatMap(savedLeave -> {
									leaveHistoryVO.setId(savedLeave.getId());
									Flux<LeaveStatus> leaveStatusFlux = Flux.empty();

									if (leaveHistoryVO.getManagerId() != null) {
										leaveStatusFlux = saveLeaveStatusForApprovers(leaveHistoryVO.getManagerId(), 1,
												savedLeave, user1.getId());
									}

									if (leaveHistoryVO.getAccountHeadId() != null) {
										leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
												leaveHistoryVO.getAccountHeadId(), 2, savedLeave, user1.getId()));
									}

									if (leaveHistoryVO.getIndiaHeadId() != null) {
										leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
												leaveHistoryVO.getIndiaHeadId(), 3, savedLeave, user1.getId()));
									}

									if (leaveHistoryVO.getHrHeadId() != null) {
										leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
												leaveHistoryVO.getHrHeadId(), 4, savedLeave, user1.getId()));
									}

									return leaveStatusFlux.then(Mono.just(leaveHistoryVO));
								});
							}
						}));
	}
	
	
	private Mono<LeaveHistoryVO> addLOPLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1,
	        UserProfileVO user2, RoleVO role) {
	    System.out.println("LOP");
	    String empLocation = user2.getLocation();

	    return calculateWorkingDays(user2.getEmpCode(), leaveHistoryVO.getFromDate(), leaveHistoryVO.getToDate())
	            .flatMap(noOfWorkingDays -> {
	                leaveHistoryVO.setUserId(user2.getId());
	                leaveHistoryVO.setMessage("Leave applied successfully");
	                leaveHistoryVO.setNoOfDays(noOfWorkingDays);

	                LeaveHistory leaveHistory = commonMapper.mapLeaveHistoryFromVO(leaveHistoryVO);
	                leaveHistory.setCreatedBy(user1.getId());
	                leaveHistory.setCreatedDate(LocalDateTime.now());
	                leaveHistory.setLastModifiedBy(user1.getId());
	                leaveHistory.setLastModifiedDate(LocalDateTime.now());

	                return leaveHistoryRepository.save(leaveHistory).flatMap(savedLeave -> {
	                    LopConfig lopConfig = new LopConfig();
	                    lopConfig.setCycleId(leaveHistoryVO.getCycleId());
	                    lopConfig.setLeaveId(savedLeave.getId());
	                    lopConfig.setUserId(user2.getId());
	                    lopConfig.setCreatedBy(user1.getId());
	                    lopConfig.setLastModifiedBy(user1.getId());
	                    lopConfig.setCreatedDate(LocalDateTime.now());
	                    lopConfig.setLastModifiedDate(LocalDateTime.now());

	                    return lopConfigRepository.save(lopConfig)
	                            .then(Mono.defer(() -> {
	                                leaveHistoryVO.setId(savedLeave.getId());
	                                Flux<LeaveStatus> leaveStatusFlux = Flux.empty();

	                                if (leaveHistoryVO.getManagerId() != null) {
	                                    leaveStatusFlux = leaveStatusFlux.concatWith(
	                                            saveLeaveStatusForApprovers(leaveHistoryVO.getManagerId(), 1,
	                                                    savedLeave, user1.getId()));
	                                }

	                                if (leaveHistoryVO.getAccountHeadId() != null) {
	                                    leaveStatusFlux = leaveStatusFlux.concatWith(
	                                            saveLeaveStatusForApprovers(leaveHistoryVO.getAccountHeadId(), 2,
	                                                    savedLeave, user1.getId()));
	                                }

	                                if (leaveHistoryVO.getIndiaHeadId() != null) {
	                                    leaveStatusFlux = leaveStatusFlux.concatWith(
	                                            saveLeaveStatusForApprovers(leaveHistoryVO.getIndiaHeadId(), 3,
	                                                    savedLeave, user1.getId()));
	                                }

	                                if (leaveHistoryVO.getHrHeadId() != null) {
	                                    leaveStatusFlux = leaveStatusFlux.concatWith(
	                                            saveLeaveStatusForApprovers(leaveHistoryVO.getHrHeadId(), 4,
	                                                    savedLeave, user1.getId()));
	                                }

	                                return leaveStatusFlux.then(Mono.just(leaveHistoryVO));
	                            }));
	                });
	            });
	}




	private Mono<LeaveHistoryVO> addSpecialLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1,
			UserProfileVO user2, RoleVO role) {
		List<Integer> satisfyingStatusIds = new ArrayList<>();

		return leaveHistoryRepository.findByUserIdAndLeaveId(user2.getId(), leaveHistoryVO.getLeaveId())
				.flatMap(existingLeave -> leaveStatusRepository.findByLeaveId(existingLeave.getId())
						.filter(leaveStatus -> leaveStatus.getStatusId() != 8).collectList())
				.flatMap(filteredLeaveStatusList -> {
					List<LeaveStatus> latestLeaveStatusList = filteredLeaveStatusList.stream()
							.max(Comparator.comparing(LeaveStatus::getLastModifiedDate)).map(Collections::singletonList)
							.orElseGet(Collections::emptyList);

					if (!latestLeaveStatusList.isEmpty() && (latestLeaveStatusList.get(0).getStatusId() == 1
							|| latestLeaveStatusList.get(0).getStatusId() == 2
							|| latestLeaveStatusList.get(0).getStatusId() == 5
							|| latestLeaveStatusList.get(0).getStatusId() == 7)) {
						satisfyingStatusIds.add(latestLeaveStatusList.get(0).getId());
					}

					return Mono.just(satisfyingStatusIds);
				}).collectList().flatMap(collectedSatisfyingStatusIds -> {
					boolean allListsEmpty = collectedSatisfyingStatusIds.stream().allMatch(List::isEmpty);

					if (allListsEmpty) {
						String empLocation = user2.getLocation();

						return calculateWorkingDays(user2.getEmpCode(), leaveHistoryVO.getFromDate(),
								leaveHistoryVO.getToDate())
								.flatMap(noOfWorkingDays -> leaveLimitRepository
										.findByLeaveIdAndRoleId(leaveHistoryVO.getLeaveId(), role.getId())
										.flatMap(leaveLimit -> {
											int allocated = leaveLimit.getLimitAllowed();
											if (noOfWorkingDays > allocated) {
												leaveHistoryVO
														.setMessage("Duration is greater than the duration allowed");
												return Mono.just(leaveHistoryVO);
											} else {
												leaveHistoryVO.setUserId(user2.getId());
												leaveHistoryVO.setMessage("Leave applied successfully");
												leaveHistoryVO.setNoOfDays(noOfWorkingDays);

												LeaveHistory leaveHistory = commonMapper
														.mapLeaveHistoryFromVO(leaveHistoryVO);
												leaveHistory.setCreatedBy(user1.getId());
												leaveHistory.setCreatedDate(LocalDateTime.now());
												leaveHistory.setLastModifiedBy(user1.getId());
												leaveHistory.setLastModifiedDate(LocalDateTime.now());

												return leaveHistoryRepository.save(leaveHistory).flatMap(savedLeave -> {
													leaveHistoryVO.setId(savedLeave.getId());
													Flux<LeaveStatus> leaveStatusFlux = Flux.empty();

													if (leaveHistoryVO.getManagerId() != null) {
														leaveStatusFlux = saveLeaveStatusForApprovers(
																leaveHistoryVO.getManagerId(), 1, savedLeave,
																user1.getId());
													}

													if (leaveHistoryVO.getAccountHeadId() != null) {
														leaveStatusFlux = leaveStatusFlux
																.concatWith(saveLeaveStatusForApprovers(
																		leaveHistoryVO.getAccountHeadId(), 2,
																		savedLeave, user1.getId()));
													}

													if (leaveHistoryVO.getIndiaHeadId() != null) {
														leaveStatusFlux = leaveStatusFlux
																.concatWith(saveLeaveStatusForApprovers(
																		leaveHistoryVO.getIndiaHeadId(), 3, savedLeave,
																		user1.getId()));
													}

													if (leaveHistoryVO.getHrHeadId() != null) {
														leaveStatusFlux = leaveStatusFlux
																.concatWith(saveLeaveStatusForApprovers(
																		leaveHistoryVO.getHrHeadId(), 4, savedLeave,
																		user1.getId()));
													}

													return leaveStatusFlux.then(Mono.just(leaveHistoryVO));
												});
											}
										}));
					} else {
						leaveHistoryVO.setMessage("This special leave has already been taken.");
						return Mono.just(leaveHistoryVO);
					}
				});
	}

	private Mono<Integer> calculateWorkingDays(String empCode, LocalDate fromDate, LocalDate toDate) {
		return webClientBuilder.build().get()
				.uri(Constants.HOLIDAY_SERVICE_URL + "/holiday/get-all-user-holiday-for-all-year/" + empCode).retrieve()
				.bodyToMono(HolidayResponse.class).map(holidayResponse -> {
					List<HolidayVO> holidays = holidayResponse.getData();
					int workingDays = 0;
					LocalDate currentDate = fromDate;

					while (!currentDate.isAfter(toDate)) {
						if (isWorkingDay(currentDate) && !isHoliday(currentDate, holidays)) {
							workingDays++;
						}
						currentDate = currentDate.plusDays(1);
					}

					return workingDays;
				});
	}

	private boolean isWorkingDay(LocalDate date) {
		return date.getDayOfWeek() != DayOfWeek.SATURDAY && date.getDayOfWeek() != DayOfWeek.SUNDAY;
	}

	private boolean isHoliday(LocalDate date, List<HolidayVO> holidays) {
		return holidays.stream().anyMatch(holiday -> holiday.getHolidayDate().isEqual(date));
	}

//	private Mono<Long> fetchHolidaysAndCalculateExcludedDays(String empCode, LocalDate fromDate, LocalDate toDate) {
//		return webClientBuilder.build().get()
//				.uri(Constants.HOLIDAY_SERVICE_URL + "/holiday/get-all-user-holiday/" + empCode).retrieve()
//				.bodyToMono(HolidayResponse.class).map(holidayResponse -> {
//					List<HolidayVO> holidays = holidayResponse.getData();
//					long excludedDays = holidays.stream()
//							.filter(holiday -> holiday.getHolidayDate().isAfter(fromDate.minusDays(1))
//									&& holiday.getHolidayDate().isBefore(toDate.plusDays(1)))
//							.count();
//					return excludedDays;
//				});
//	}
//
//	private long calculateWorkingDays(LocalDate fromDate, LocalDate toDate) {
//		long workingDays = 0;
//		LocalDate currentDate = fromDate;
//		while (!currentDate.isAfter(toDate)) {
//			if (currentDate.getDayOfWeek() != DayOfWeek.SATURDAY && currentDate.getDayOfWeek() != DayOfWeek.SUNDAY) {
//				workingDays++;
//			}
//			currentDate = currentDate.plusDays(1);
//		}
//		return workingDays;
//	}

	public Mono<String> DeductEmployeeLeaveBalance(Integer userId, Integer applierId, Integer roleId, Integer leaveId,
			Integer noOfWorkingDays) {
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance - noOfWorkingDays;
			if (newBalance < 0) {
				return Mono.just("Insufficient leave balance to apply this leave");
			} else {
				leaveBalance.setBalanceLeave(newBalance);
				leaveBalance.setLastModifiedBy(applierId);	
				leaveBalance.setLastModifiedDate(LocalDateTime.now());
				leaveBalance.setRemarks("Normal allocation");
				return leaveBalanceRepository.save(leaveBalance).then(Mono.just("Leave balance updated successfully"));
			}
		});
	}

	@Override
	public Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl : cancelLeave() Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});
		return Flux.fromIterable(leaveHistoryVOList).flatMap(leaveVO -> leaveHistoryRepository.findById(leaveVO.getId())
				.flatMapMany(leave -> leaveStatusRepository.findByLeaveId(leave.getId()).flatMap(leaveStatus -> {
					if (leaveStatus.getApproverLevel() == 1) {
						leaveStatus.setStatusId(5);
					} else {
						leaveStatus.setStatusId(8);
					}
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedDate(LocalDateTime.now());
						leaveStatus.setLastModifiedBy(userProfile.getId());
						leaveStatus.setUserComment(leaveVO.getUserComment());
						return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
							LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
							updatedLeaveVO.setMessage("Leave canceled successfully");
							return Mono.just(updatedLeaveVO);
						});
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				}).switchIfEmpty(Mono.defer(() -> {
					LeaveHistoryVO leaves = new LeaveHistoryVO();
					leaves.setMessage("Leave status not found");
					return Mono.just(leaves);
				}))).switchIfEmpty(Mono.defer(() -> {
					LeaveHistoryVO leaveVOs = new LeaveHistoryVO();
					leaveVOs.setMessage("Leave not found");
					return Mono.just(leaveVOs);
				}))).doFinally(signalType -> {
					LOGGER.info("LeaveHistoryServiceImpl: cancelLeave() Completed");
				});
	}

	@Override
	public Flux<LeaveStatusVO> getAllLeaveStatusBasedOnLeaveId(Integer id) {
		LOGGER.info("LeaveHistoryServiceImpl : getAllLeaveStatusBasedOnLeaveId() Started");

		Flux<LeaveStatus> leaveStatusFlux = leaveStatusRepository.findByLeaveId(id);

		return leaveStatusFlux.flatMap(leaveStatus -> statusMasterRepository.findById(leaveStatus.getStatusId())
				.flatMap(statusMaster -> webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/" + leaveStatus.getApproverId())
						.retrieve().bodyToMono(UserResponse.class).flatMap(this::getApproverUserProfile)
						.map(approver -> {
							LeaveStatusVO leaveStatusVO = commonMapper.mapLeaveStatusFromBO(leaveStatus);
							if (!(leaveStatusVO.getStatusId() == 1 || leaveStatusVO.getStatusId() == 5
									|| leaveStatusVO.getStatusId() == 8)) {
								leaveStatusVO.setModifiedDate(leaveStatus.getLastModifiedDate().toLocalDate());
							}
							leaveStatusVO.setStatus(statusMaster.getStatusName());
							leaveStatusVO.setApproverName(approver.getFirstName() + " " + approver.getLastName());
							return leaveStatusVO;
						})))
				.sort(Comparator.comparing(LeaveStatusVO::getId)).doFinally(signalType -> {
					LOGGER.info("LeaveHistoryServiceImpl: getAllLeaveStatusBasedOnLeaveId() Completed");
				});

	}

	@Override
	public Flux<UserLeaveVO> filterLeaveOfUser(LeaveHistoryVO leaveHistoryVO, String empcode) {
		LOGGER.info("UserProfileServiceImpl : filterLeaveOfUser() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();

						Flux<LeaveHistory> leaveHistoryFlux;
						if (leaveHistoryVO.getToDate() != null && leaveHistoryVO.getLeaveId() == null
								&& leaveHistoryVO.getFromDate() == null) {
							leaveHistoryFlux = leaveHistoryRepository.findByUserIdAndToDateLessThanEqual(user.getId(),
									leaveHistoryVO.getToDate());
						} else if (leaveHistoryVO.getLeaveId() != null && leaveHistoryVO.getToDate() == null
								&& leaveHistoryVO.getFromDate() == null) {
							leaveHistoryFlux = leaveHistoryRepository.findByUserIdAndLeaveId(user.getId(),
									leaveHistoryVO.getLeaveId());

						} else if (leaveHistoryVO.getFromDate() != null && leaveHistoryVO.getToDate() == null
								&& leaveHistoryVO.getLeaveId() == null) {
							leaveHistoryFlux = leaveHistoryRepository.findByUserIdAndFromDateGreaterThanEqual(
									user.getId(), leaveHistoryVO.getFromDate());

						} else if (leaveHistoryVO.getToDate() == null) {
							leaveHistoryFlux = leaveHistoryRepository.findByUserIdAndLeaveIdAndFromDateGreaterThanEqual(
									user.getId(), leaveHistoryVO.getLeaveId(), leaveHistoryVO.getFromDate());

						} else if (leaveHistoryVO.getFromDate() == null) {
							leaveHistoryFlux = leaveHistoryRepository.findByUserIdAndLeaveIdAndToDateLessThanEqual(
									user.getId(), leaveHistoryVO.getLeaveId(), leaveHistoryVO.getToDate());

						} else if (leaveHistoryVO.getLeaveId() == null) {
							leaveHistoryFlux = leaveHistoryRepository
									.findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(user.getId(),
											leaveHistoryVO.getFromDate(), leaveHistoryVO.getToDate());

						} else {
							leaveHistoryFlux = leaveHistoryRepository
									.findByUserIdAndLeaveIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(
											user.getId(), leaveHistoryVO.getLeaveId(), leaveHistoryVO.getFromDate(),
											leaveHistoryVO.getToDate());
						}

						return leaveHistoryFlux.flatMap(leaveHistory -> {
							return getLeaveHistoryVO(leaveHistory);
						}).sort(Comparator.comparing(UserLeaveVO::getId).reversed()).doFinally(signalType -> {
							LOGGER.info("LeaveHistoryServiceImpl: filterLeaveOfUser() Completed");
						});
					} else {
						return Flux.empty();
					}
				});
	}

	@Override
	public Flux<UserLeaveVO> getAllLeaveOfUser(String empcode) {
		LOGGER.info("UserProfileServiceImpl : getAllLeaveOfUser() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return leaveHistoryRepository.findByUserId(user.getId()).flatMap(leaveHistory -> {
							return getLeaveHistoryVO(leaveHistory);
						}).collectSortedList(Comparator.comparing(UserLeaveVO::getId)).flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(UserLeaveVO::getId).reversed()).doFinally(signalType -> {
									LOGGER.info("LeaveHistoryServiceImpl: getAllLeaveOfUser() Completed");
								});
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> {
					return Flux.empty();
				});
	}

	private Mono<UserLeaveVO> getLeaveHistoryVO(LeaveHistory leaveHistory) {
		return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId()).flatMap(leaveSubCategory -> {
			return leaveStatusRepository.findByLeaveId(leaveHistory.getId())
					.filter(leaveStatus -> leaveStatus.getStatusId() != 8).collectList()
					.flatMap(filteredLeaveStatusList -> {
						if (!filteredLeaveStatusList.isEmpty()) {
							LeaveStatus latestLeaveStatus = filteredLeaveStatusList.stream()
									.max(Comparator.comparing(LeaveStatus::getLastModifiedDate)).orElse(null);

							return statusMasterRepository.findById(latestLeaveStatus.getStatusId())
									.flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
									.defaultIfEmpty("").map(leaveStatus -> {
										UserLeaveVO originalLeaveHistory = commonMapper
												.mapUserLeaveFromBO(leaveHistory);
										originalLeaveHistory
												.setLeaveSubCategory(leaveSubCategory.getLeaveSubCategory());
										originalLeaveHistory
												.setAppliedDate(leaveHistory.getCreatedDate().toLocalDate());
										originalLeaveHistory.setLeaveStatus(leaveStatus);
										originalLeaveHistory.setUserComment(latestLeaveStatus.getUserComment());

										return originalLeaveHistory;
									});

						} else {
							return Mono.justOrEmpty(new UserLeaveVO());
						}
					});
		});
	}

	@Override
	public Flux<UserLeaveVO> getAllLeaveOfUserForCancellation(String empcode) {
		LOGGER.info("UserProfileServiceImpl : getAllLeaveOfUserForCancellation() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return leaveHistoryRepository.findByUserId(user.getId()).flatMap(leaveHistory -> {

							return getLeaveHistoryVOForCancellation(leaveHistory);
						}).collectSortedList(Comparator.comparing(UserLeaveVO::getId)).flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(UserLeaveVO::getId).reversed()).doFinally(signalType -> {
									LOGGER.info(
											"LeaveHistoryServiceImpl: getAllLeaveOfUserForCancellation() Completed");
								});
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> {
					return Flux.empty();
				});
	}

	@Override
	public Flux<LeaveHistoryVO> getAllLeaveOfUserWithApproverDetails(String empcode) {
		LOGGER.info("UserProfileServiceImpl : getAllLeaveOfUserWithApproverDetails() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return leaveHistoryRepository.findByUserId(user.getId()).flatMap(leaveHistory -> {
							Flux<LeaveStatusVO> leaveStatusFlux = getLeaveStatusFlux(leaveHistory);

							return getLeaveHistoryVO(leaveHistory, leaveStatusFlux);
						}).collectSortedList(Comparator.comparing(LeaveHistoryVO::getId))
								.flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(LeaveHistoryVO::getId).reversed()).doFinally(signalType -> {
									LOGGER.info(
											"LeaveHistoryServiceImpl: getAllLeaveOfUserWithApproverDetails() Completed");
								});
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> {
					return Flux.empty();
				});
	}

	private Flux<LeaveStatusVO> getLeaveStatusFlux(LeaveHistory leaveHistory) {
		Flux<LeaveStatus> leaveStatusFlux = leaveStatusRepository.findByLeaveId(leaveHistory.getId());

		return leaveStatusFlux.flatMap(leaveStatus -> statusMasterRepository.findById(leaveStatus.getStatusId())
				.flatMap(statusMaster -> webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/" + leaveStatus.getApproverId())
						.retrieve().bodyToMono(UserResponse.class).flatMap(this::getApproverUserProfile)
						.map(approver -> {
							LeaveStatusVO leaveStatusVO = commonMapper.mapLeaveStatusFromBO(leaveStatus);
							if (!(leaveStatusVO.getStatusId() == 1 || leaveStatusVO.getStatusId() == 5
									|| leaveStatusVO.getStatusId() == 8)) {
								leaveStatusVO.setModifiedDate(leaveStatus.getLastModifiedDate().toLocalDate());
							}
							leaveStatusVO.setStatus(statusMaster.getStatusName());
							leaveStatusVO.setApproverName(approver.getFirstName() + " " + approver.getLastName());
							return leaveStatusVO;
						})))
				.sort(Comparator.comparing(LeaveStatusVO::getId));
	}

	private Mono<UserProfileVO> getApproverUserProfile(UserResponse approverResponse) {
		UserProfileVO approver = approverResponse.getData();
		return Mono.justOrEmpty(approver);
	}

	private Mono<LeaveHistoryVO> getLeaveHistoryVO(LeaveHistory leaveHistory, Flux<LeaveStatusVO> leaveStatusFlux) {
		return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId()).flatMap(leaveSubCategory -> {
			return leaveStatusRepository.findByLeaveId(leaveHistory.getId())
					.filter(leaveStatus -> leaveStatus.getStatusId() != 8).collectList()
					.flatMap(filteredLeaveStatusList -> {
						if (!filteredLeaveStatusList.isEmpty()) {
							LeaveStatus latestLeaveStatus = filteredLeaveStatusList.stream()
									.max(Comparator.comparing(LeaveStatus::getLastModifiedDate)).orElse(null);

							return statusMasterRepository.findById(latestLeaveStatus.getStatusId())
									.flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
									.defaultIfEmpty("").map(leaveStatus -> {
										LeaveHistoryVO originalLeaveHistory = commonMapper
												.mapLeaveHistoryFromBO(leaveHistory);
										originalLeaveHistory
												.setLeaveSubCategory(leaveSubCategory.getLeaveSubCategory());
										originalLeaveHistory
												.setAppliedDate(leaveHistory.getCreatedDate().toLocalDate());
										originalLeaveHistory.setLeaveStatus(leaveStatus);

										return originalLeaveHistory;
									})
									.flatMap(originalLeaveHistory -> leaveStatusFlux.collectList().map(combinedList -> {
										originalLeaveHistory.setLeaveStatusFlux(Flux.fromIterable(combinedList));
										return originalLeaveHistory;
									}));
						} else {
							return Mono.justOrEmpty(new LeaveHistoryVO());
						}
					});
		}).switchIfEmpty(Mono.justOrEmpty(new LeaveHistoryVO()));

	}

	private Mono<UserLeaveVO> getLeaveHistoryVOForCancellation(LeaveHistory leaveHistory) {
		return leaveStatusRepository.findByLeaveId(leaveHistory.getId())
				.filter(leaveStatus -> leaveStatus.getStatusId() != 8).collectList()
				.flatMap(filteredLeaveStatusList -> {
					if (!filteredLeaveStatusList.isEmpty()) {
						LeaveStatus latestLeaveStatus = filteredLeaveStatusList.stream()
								.max(Comparator.comparing(LeaveStatus::getLastModifiedDate)).orElse(null);

						if (latestLeaveStatus != null
								&& (latestLeaveStatus.getStatusId() == 2 || latestLeaveStatus.getStatusId() == 1)) {
							return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId())
									.flatMap(leaveSubCategory -> {
										return statusMasterRepository.findById(latestLeaveStatus.getStatusId())
												.flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
												.defaultIfEmpty("").map(leaveStatus -> {
													UserLeaveVO originalLeaveHistory = commonMapper
															.mapUserLeaveFromBO(leaveHistory);
													originalLeaveHistory.setLeaveSubCategory(
															leaveSubCategory.getLeaveSubCategory());
													originalLeaveHistory.setAppliedDate(
															leaveHistory.getCreatedDate().toLocalDate());
													originalLeaveHistory.setLeaveStatus(leaveStatus);

													return originalLeaveHistory;
												});
									});
						} else {
							return Mono.empty();
						}
					} else {
						return Mono.empty();
					}
				});
	}

	@Override
	public Flux<LeaveApprovalsVO> approveLeave(List<LeaveApprovalsVO> leaveHistoryVOs, String empcode, String role) {
		LOGGER.info("LeaveHistoryServiceImpl: approveLeave Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		Mono<SystemConfigVO> approverLevelMono = webClientBuilder.build().get()
				.uri(Constants.SYSTEM_CONFIG_SERVICE_URL
						+ "common/get-system-config-by-moduleName-constantName/LEAVE/LEAVE_APPROVAL_LEVEL")
				.retrieve().bodyToMono(SystemConfigResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return userResponseMono.zipWith(approverLevelMono).flatMapMany(tuple -> {
			UserProfileVO userProfile = tuple.getT1();
			SystemConfigVO approverLevel = tuple.getT2();
			AtomicInteger highestLevel = new AtomicInteger(0);

			if (userProfile == null || approverLevel == null) {
				return Flux.empty();
			}

			return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
					.findByLeaveIdAndApproverId(requests.getId(), userProfile.getId()).flatMap(foundOutObject -> {
						if (foundOutObject != null) {
							highestLevel.set(Math.max(highestLevel.get(), foundOutObject.getApproverLevel()));
							return leaveStatusRepository
									.findByLeaveIdAndApproverLevel(requests.getId(), foundOutObject.getApproverLevel())
									.flatMap(nextLeaveStatus -> {
										nextLeaveStatus.setStatusId(2);
										nextLeaveStatus.setApproverComment(requests.getApproverComment());
										nextLeaveStatus.setLastModifiedDate(LocalDateTime.now());
										nextLeaveStatus.setLastModifiedBy(userProfile.getId());
										return leaveStatusRepository.save(nextLeaveStatus).thenReturn(requests);
									});
						} else {
							return Mono.empty();
						}
					}).thenMany(Mono.fromCallable(() -> highestLevel.get()).flatMapMany(level -> {
						if (level != approverLevel.getConstantValue()) {
							return leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
									.collectList().flatMapMany(nextApproverStatusList -> {
										if (!nextApproverStatusList.isEmpty()) {
											return Flux.fromIterable(nextApproverStatusList)
													.flatMap(nextApproverStatus -> {
														if (nextApproverStatus.getStatusId() == 8) {
															nextApproverStatus.setStatusId(1);
															nextApproverStatus.setLastModifiedDate(LocalDateTime.now());
														}
														return leaveStatusRepository.save(nextApproverStatus);
													}).then(Mono.just(requests));
										} else {
											return Mono.just(requests);
										}
									});
						} else {
							return Mono.just(requests);
						}
					})).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}))).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
		}).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Completed"));
	}

	@Override
	public Flux<LeaveApprovalsVO> rejectLeave(List<LeaveApprovalsVO> leaveHistoryVOs, String empcode, String role) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectLeave Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.error(new RuntimeException("User not found"));
					}
				});

		AtomicInteger highestLevel = new AtomicInteger(0);

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(request -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverId(request.getId(), userProfile.getId()).flatMap(foundLeaveStatus -> {
							highestLevel.set(Math.max(highestLevel.get(), foundLeaveStatus.getApproverLevel()));
							if (foundLeaveStatus.getStatusId() == 1 || foundLeaveStatus.getStatusId() == 8) {
								return leaveStatusRepository.findByLeaveIdAndApproverLevel(request.getId(),
										foundLeaveStatus.getApproverLevel()).flatMap(nextLeaveStatus -> {
											nextLeaveStatus.setStatusId(3);
											nextLeaveStatus.setApproverComment(request.getApproverComment());
											nextLeaveStatus.setLastModifiedDate(LocalDateTime.now());
											nextLeaveStatus.setLastModifiedBy(userProfile.getId());
											return leaveStatusRepository.save(nextLeaveStatus)
													.then(addEmployeeLeaveBalanceForLeaveRejection(request.getLeaveId(),
															request.getUserId(), request.getNoOfDays(),
															userProfile.getId()))
													.thenReturn(request);
										});
							} else {
								return Mono.empty();
							}
						}).switchIfEmpty(Mono.error(new RuntimeException("Leave status not found")))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectLeave Completed"));
	}

	@Override
	public Flux<LeaveApprovalsVO> approveCancelLeave(List<LeaveApprovalsVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeave Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		Mono<SystemConfigVO> approverLevelMono = webClientBuilder.build().get()
				.uri(Constants.SYSTEM_CONFIG_SERVICE_URL
						+ "common/get-system-config-by-moduleName-constantName/LEAVE/LEAVE_APPROVAL_LEVEL")
				.retrieve().bodyToMono(SystemConfigResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		AtomicInteger highestLevel = new AtomicInteger(0);

		return userResponseMono.zipWith(approverLevelMono).flatMapMany(tuple -> {
			UserProfileVO userProfile = tuple.getT1();
			SystemConfigVO approverLevel = tuple.getT2();

			return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
					.findByLeaveIdAndApproverId(requests.getId(), userProfile.getId()).flatMap(foundOutObject -> {
						if (foundOutObject != null) {
							highestLevel.set(Math.max(highestLevel.get(), foundOutObject.getApproverLevel()));
							return leaveStatusRepository
									.findByLeaveIdAndApproverLevel(requests.getId(), foundOutObject.getApproverLevel())
									.flatMap(nextLeaveStatus -> {

										nextLeaveStatus.setStatusId(4);
										nextLeaveStatus.setApproverComment(requests.getApproverComment());
										nextLeaveStatus.setLastModifiedDate(LocalDateTime.now());
										nextLeaveStatus.setLastModifiedBy(userProfile.getId());
										return leaveStatusRepository.save(nextLeaveStatus)
												.then(addEmployeeLeaveBalanceForCancelLeaveApproval(
														requests.getLeaveId(), requests.getUserId(), userProfile.getId(),
														requests.getNoOfDays(), highestLevel.get()))
												.thenReturn(requests);
									});
						} else {
							return Mono.empty();
						}
					}).thenMany(Mono.fromCallable(() -> highestLevel.get()).flatMapMany(level -> {
						if (level != approverLevel.getConstantValue()) {
							return leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
									.collectList().flatMapMany(nextApproverStatusList -> {
										if (!nextApproverStatusList.isEmpty()) {
											return Flux.fromIterable(nextApproverStatusList)
													.flatMap(nextApproverStatus -> {
														if (nextApproverStatus.getStatusId() == 8) {
															nextApproverStatus.setStatusId(5);
															nextApproverStatus.setLastModifiedDate(LocalDateTime.now());
														}
														return leaveStatusRepository.save(nextApproverStatus);
													}).then(Mono.just(requests));
										} else {
											return Mono.just(requests);
										}
									});
						} else {
							return Mono.just(requests);
						}
					})).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}))).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
		}).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeave Completed"));
	}

	private Mono<Void> addEmployeeLeaveBalanceForLeaveRejection(Integer leaveId, Integer userId, Integer noOfDays,
			Integer approverId) {
		LOGGER.info("LeaveHistoryServiceImpl : addEmployeeLeaveBalanceForLeaveRejection() Started");

		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance + noOfDays;
			leaveBalance.setBalanceLeave(newBalance);
			leaveBalance.setLastModifiedBy(approverId);
			leaveBalance.setLastModifiedDate(LocalDateTime.now());
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

	private Mono<Void> addEmployeeLeaveBalanceForCancelLeaveApproval(Integer leaveId, Integer userId, Integer approverId, Integer noOfDays,
			Integer approverLevel) {
		LOGGER.info("LeaveHistoryServiceImpl: addEmployeeLeaveBalanceForCancelLeaveApproval() Started");

		return leaveStatusRepository.findAll().collectList().flatMap(leaveStatusList -> {
			LeaveStatus level = leaveStatusList.stream().max(Comparator.comparing(LeaveStatus::getApproverLevel))
					.orElse(null);
			if (level != null && approverLevel == level.getApproverLevel()) {
				return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
					int balance = leaveBalance.getBalanceLeave();
					int newBalance = balance + noOfDays;
					leaveBalance.setBalanceLeave(newBalance);
					leaveBalance.setLastModifiedBy(approverId);
					leaveBalance.setLastModifiedDate(LocalDateTime.now());
					return leaveBalanceRepository.save(leaveBalance).then();
				});
			} else {
				return Mono.empty();
			}
		});
	}

	@Override
	public Flux<LeaveApprovalsVO> rejectCancelLeave(List<LeaveApprovalsVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeave Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.error(new RuntimeException("User not found"));
					}
				});

		AtomicInteger highestLevel = new AtomicInteger(0);

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(request -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverId(request.getId(), userProfile.getId()).flatMap(foundLeaveStatus -> {
							highestLevel.set(Math.max(highestLevel.get(), foundLeaveStatus.getApproverLevel()));
							if (foundLeaveStatus.getStatusId() == 5 || foundLeaveStatus.getStatusId() == 8) {
								return leaveStatusRepository.findByLeaveIdAndApproverLevel(request.getId(),
										foundLeaveStatus.getApproverLevel()).flatMap(nextLeaveStatus -> {
											nextLeaveStatus.setStatusId(7);
											nextLeaveStatus.setApproverComment(request.getApproverComment());
											nextLeaveStatus.setLastModifiedDate(LocalDateTime.now());
											nextLeaveStatus.setLastModifiedBy(userProfile.getId());
											return leaveStatusRepository.save(nextLeaveStatus)
													.then(addEmployeeLeaveBalanceForLeaveRejection(request.getLeaveId(),
															request.getUserId(), request.getNoOfDays(),
															userProfile.getId()))
													.thenReturn(request);
										});
							} else {
								return Mono.empty();
							}
						}).switchIfEmpty(Mono.error(new RuntimeException("Leave status not found")))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeave Completed"));
	}

	@Override
	public Flux<LeaveApprovalsVO> getAllLeaveForApprover(String empcode) {
		LOGGER.info("UserProfileServiceImpl : getAllLeaveForApprover() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					UserProfileVO user = userResponse.getData();
					Flux<LeaveStatus> leaveStatusFlux = leaveStatusRepository.findByApproverIdAndStatusId(user.getId(),
							1);
					return leaveStatusFlux
							.flatMap(leaveStatus -> leaveHistoryRepository.findById(leaveStatus.getLeaveId())
									.flatMap(leaveHistory -> statusMasterRepository.findById(leaveStatus.getStatusId())
											.flatMap(statusMaster -> leaveSubCategoryMasterRepository
													.findById(leaveHistory.getLeaveId()).flatMap(leaveSubCategory -> {
														LeaveApprovalsVO leaveHistoryVO = commonMapper
																.mapLeaveApprovalsFromBO(leaveHistory);

														return webClientBuilder.build().get()
																.uri(Constants.USER_SERVICE_URL
																		+ "/api/user/get-user-by-id/"
																		+ leaveHistory.getUserId())
																.retrieve().bodyToMono(UserResponse.class)
																.flatMap(userProfileResponse -> {
																	UserProfileVO userProfile = userProfileResponse
																			.getData();
																	leaveHistoryVO
																			.setUsername(userProfile.getFirstName()
																					+ " " + userProfile.getLastName());
																	leaveHistoryVO.setLeaveStatus(
																			statusMaster.getStatusName());
																	leaveHistoryVO.setLeaveSubCategory(
																			leaveSubCategory.getLeaveSubCategory());
																	return Mono.just(leaveHistoryVO);
																});
													}))))
							.collectSortedList(Comparator.comparing(LeaveApprovalsVO::getId).reversed())
							.flatMapMany(Flux::fromIterable).doFinally(signalType -> {
								LOGGER.info("UserProfileServiceImpl: getAllLeaveForApprover() Completed");
							});
				});
	}

	@Override
	public Flux<LeaveApprovalsVO> getAllCancelLeaveForApprover(String empcode) {
		LOGGER.info("UserProfileServiceImpl : getAllCancelLeaveForApprover() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					UserProfileVO user = userResponse.getData();
					Flux<LeaveStatus> leaveStatusFlux = leaveStatusRepository.findByApproverIdAndStatusId(user.getId(),
							5);
					return leaveStatusFlux
							.flatMap(leaveStatus -> leaveHistoryRepository.findById(leaveStatus.getLeaveId())
									.flatMap(leaveHistory -> statusMasterRepository.findById(leaveStatus.getStatusId())
											.flatMap(statusMaster -> leaveSubCategoryMasterRepository
													.findById(leaveHistory.getLeaveId()).flatMap(leaveSubCategory -> {
														LeaveApprovalsVO leaveHistoryVO = commonMapper
																.mapLeaveApprovalsFromBO(leaveHistory);

														return webClientBuilder.build().get()
																.uri(Constants.USER_SERVICE_URL
																		+ "/api/user/get-user-by-id/"
																		+ leaveHistory.getUserId())
																.retrieve().bodyToMono(UserResponse.class)
																.flatMap(userProfileResponse -> {
																	UserProfileVO userProfile = userProfileResponse
																			.getData();
																	leaveHistoryVO
																			.setUsername(userProfile.getFirstName()
																					+ " " + userProfile.getLastName());
																	leaveHistoryVO.setLeaveStatus(
																			statusMaster.getStatusName());
																	leaveHistoryVO.setUserComment(
																			leaveStatus.getUserComment());
																	leaveHistoryVO.setLeaveSubCategory(
																			leaveSubCategory.getLeaveSubCategory());
																	return Mono.just(leaveHistoryVO);
																});

													}))))
							.collectSortedList(Comparator.comparing(LeaveApprovalsVO::getId).reversed())
							.flatMapMany(Flux::fromIterable).doFinally(signalType -> {
								LOGGER.info("UserProfileServiceImpl: getAllCancelLeaveForApprover() Completed");
							});
				});
	}

//existing code in working condition
//	@Override
//	public Mono<LeaveResponse> getAllLeavesAndWfhOfUser(String empCode, DatesRangeVO datesRangeVO) {
//		return webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
//				.bodyToMono(UserResponse.class)
//				.flatMap(userResponse -> {
//					UserProfileVO user = userResponse.getData();
//					return processLeaveAndWorkFromHomeHistory(user, datesRangeVO);
//				})
//				.onErrorResume(throwable -> {
//					// Log the error for debugging purposes
//					LOGGER.error("Error getting user details by empCode: {}", empCode, throwable);
//					return Mono.just(new LeaveResponse("Unknown", Collections.emptyMap()));
//				});
//	}
//
//
//@Override
//public Flux<LeaveResponse> getAllLeavesAndWfhForManager(String empCode, DatesRangeVO datesRangeVO) {
//	return webClientBuilder.build()
//			.get()
//			.uri(Constants.USER_SERVICE_URL + "/api/user-approver/get-all-employee-for-approver/" + empCode)
//			.retrieve()
//			.bodyToMono(UserResponseList.class)
//			.flatMapMany(userResponse -> {
//				List<UserProfileVO> employees = userResponse.getData();
//				return Flux.fromIterable(employees)
//						.flatMap(user -> processLeaveAndWorkFromHomeHistory(user, datesRangeVO));
//			});
//}

	@Override
	public Flux<LeaveResponse> getAllLeavesAndWfhForManager(String empCode, DatesRangeVO datesRangeVO) {
		// Get manager's own data
		Mono<LeaveResponse> managerDataMono = getAllLeavesAndWfhOfUser(empCode, datesRangeVO);

		// Get all users reporting to the manager
		Mono<List<UserProfileVO>> employeesMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user-approver/get-all-employee-for-approver/" + empCode)
				.retrieve().bodyToMono(UserResponseList.class).map(UserResponseList::getData);

		return managerDataMono
				.flatMapMany(managerData -> employeesMono.flatMapMany(employees -> Flux.fromIterable(employees)
						.flatMap(user -> processLeaveAndWorkFromHomeHistory(user, datesRangeVO)).startWith(managerData) // Include
																														// manager's
																														// data
																														// at
																														// the
																														// beginning
				));
	}

	@Override
	public Flux<LtsColorMasterVO> getAllColorCodesOfStatus() {
		Flux<LtsColorMaster> ltsColorMasterFlux = colorCodesRepository.findAll();

		return ltsColorMasterFlux.switchIfEmpty(Flux.error(new RuntimeException("No color codes found.")))
				.flatMap(ltsColorMaster -> leaveSubCategoryMasterRepository.findById(ltsColorMaster.getLeaveId())
						.flatMap(leaveNames -> {
							LtsColorMasterVO ltsColorMasterVO = commonMapper.mapLtsColorMasterFromBO(ltsColorMaster);
							ltsColorMasterVO.setLeaveType(leaveNames.getLeaveSubCategory());
							return Mono.just(ltsColorMasterVO);
						}));
	}

	@Override
	public Mono<LeaveResponse> getAllLeavesAndWfhOfUser(String empCode, DatesRangeVO datesRangeVO) {
		if (datesRangeVO.getFromDate().isAfter(datesRangeVO.getToDate())) {
			return Mono.error(new IllegalArgumentException("fromDate must be before or equal to toDate"));
		}
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(userResponse -> {
					UserProfileVO user = userResponse.getData();
					return processLeaveAndWorkFromHomeHistory(user, datesRangeVO);
				}).onErrorResume(throwable -> {
					// Log the error for debugging purposes
					LOGGER.error("Error getting user details by empCode: {}", empCode, throwable);
					return Mono.just(new LeaveResponse("Unknown", Collections.emptyMap()));
				});
	}

	private Mono<LeaveResponse> processLeaveAndWorkFromHomeHistory(UserProfileVO user, DatesRangeVO datesRangeVO) {
		Map<LocalDate, String> dateToLeaveMap = new ConcurrentHashMap<>();

		return leaveHistoryRepository
				.findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(user.getId(), datesRangeVO.getFromDate(),
						datesRangeVO.getToDate())
				.flatMap(leaveHistory -> processLeaveHistory(leaveHistory, dateToLeaveMap))
				.thenMany(workFromHomeHistoryRepository.findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(
						user.getId(), datesRangeVO.getFromDate(), datesRangeVO.getToDate()))
				.flatMap(workFromHome -> processWorkFromHomeHistory(workFromHome, dateToLeaveMap))
				.then(Mono.just(new LeaveResponse(user.getFirstName() + " " + user.getLastName(), dateToLeaveMap)))
				.onErrorResume(throwable -> {
					LOGGER.error("Error processing leave and work from home history for user: {}", user.getId(),
							throwable);
					return Mono.just(
							new LeaveResponse(user.getFirstName() + " " + user.getLastName(), Collections.emptyMap()));
				});
	}

	private Mono<Void> processLeaveHistory(LeaveHistory leaveHistory, Map<LocalDate, String> dateToLeaveMap) {
		return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId()).flatMap(leaveSubCategory -> {
			LeaveHistoryVO leaveHistoryVO = commonMapper.mapLeaveHistoryFromBO(leaveHistory);
			leaveHistoryVO.setLeaveSubCategory(leaveSubCategory.getLeaveSubCategory());

			return Flux
					.range(0, (int) ChronoUnit.DAYS.between(leaveHistory.getFromDate(), leaveHistory.getToDate()) + 1)
					.map(currentDay -> leaveHistory.getFromDate().plusDays(currentDay))
					.doOnNext(date -> dateToLeaveMap.put(date, leaveHistoryVO.getLeaveSubCategory())).then();
		});
	}

	private Mono<Void> processWorkFromHomeHistory(WorkFromHomeHistory workFromHome,
			Map<LocalDate, String> dateToLeaveMap) {
		return Flux.range(0, (int) ChronoUnit.DAYS.between(workFromHome.getFromDate(), workFromHome.getToDate()) + 1)
				.map(currentDay -> workFromHome.getFromDate().plusDays(currentDay))
				.doOnNext(date -> dateToLeaveMap.put(date, "Work From Home")).then();
	}

}
