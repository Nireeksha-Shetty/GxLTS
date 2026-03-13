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
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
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
	SystemConfigRepository systemConfigRepository;

	@Autowired
	NegetiveLeaveConfigRepository negetiveLeaveConfigRepository;

	@Autowired
	CommonMapper commonMapper;

	@Autowired
	WorkFromHomeHistoryRepository workFromHomeHistoryRepository;
	


	@Override
	public Mono<LeaveHistoryVO> addLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String roleName) {
	    System.out.println(empCode + " " + roleName);

	    return Mono.zip(
	            webClientBuilder.build().get()
	                    .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	                    .retrieve().bodyToMono(UserResponse.class)
	                    .map(UserResponse::getData),

	            webClientBuilder.build().get()
	                    .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + leaveHistoryVO.getEmpCode())
	                    .retrieve().bodyToMono(UserResponse.class)
	                    .map(UserResponse::getData),

	            webClientBuilder.build().get()
	                    .uri(Constants.USER_SERVICE_URL + "/api/user/get-role-by-name/" + roleName)
	                    .retrieve().bodyToMono(RoleResponse.class)
	                    .map(RoleResponse::getData)
	    ).flatMap(tuple -> {
	        UserProfileVO user1 = tuple.getT1();
	        UserProfileVO user2 = tuple.getT2();
	        RoleVO role = tuple.getT3();

	        if (user1 != null && user2 != null && role != null) {
	        	List<Integer> satisfyingStatusIds = new ArrayList<>(); // Declare outside

	        	return leaveHistoryRepository.findByUserId(user2.getId())
	        	    .filter(existingLeave ->
	        	        !(existingLeave.getToDate().isBefore(leaveHistoryVO.getFromDate()) ||
	        	          existingLeave.getFromDate().isAfter(leaveHistoryVO.getToDate()))
	        	    )
	        	    .flatMap(existingLeave -> leaveStatusRepository.findByLeaveId(existingLeave.getId())
	        	        .filter(leaveStatus -> leaveStatus.getStatusId() != 8)
	        	        .collectList()
	        	    )
	        	    .flatMap(filteredLeaveStatusList -> {
	        	        List<LeaveStatus> latestLeaveStatusList = filteredLeaveStatusList.stream()
	        	            .max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
	        	            .map(Collections::singletonList)
	        	            .orElseGet(Collections::emptyList);

	        	        System.out.println("Lll" + latestLeaveStatusList);

	        	        if (!latestLeaveStatusList.isEmpty() &&
	        	            (latestLeaveStatusList.get(0).getStatusId() == 1 || latestLeaveStatusList.get(0).getStatusId() == 2
	        	                || latestLeaveStatusList.get(0).getStatusId() == 5 || latestLeaveStatusList.get(0).getStatusId() == 7)) {
	        	            satisfyingStatusIds.add(latestLeaveStatusList.get(0).getId());
	        	        }

	        	        return Mono.just(satisfyingStatusIds); // Return the list
	        	    })
	        	    .collectList()  // Collect all lists into one list
	        	    .flatMap(collectedSatisfyingStatusIds -> {
	        	        boolean allListsEmpty = collectedSatisfyingStatusIds.stream().allMatch(List::isEmpty);

	        	        if (allListsEmpty) {
	        	            return processLeave(leaveHistoryVO, user1, user2, role)
	        	                .switchIfEmpty(Mono.just(leaveHistoryVO));
	        	        } else {
	        	            System.out.println("Satisfying Status IDs: " + collectedSatisfyingStatusIds);

	        	            leaveHistoryVO.setMessage("Leave with coinciding dates already exists");
	        	            return Mono.just(leaveHistoryVO);
	        	        }
	        	    })
	        	    .single()
	        	    .cast(LeaveHistoryVO.class);

	        } else {
	            leaveHistoryVO.setMessage("Invalid user or role information");
	            return Mono.just(leaveHistoryVO);
	        }
	    });
	}





	private Mono<LeaveHistoryVO> processLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1, UserProfileVO user2, RoleVO role) {
		System.out.println("iii");
	    return leaveSubCategoryMasterRepository.findById(leaveHistoryVO.getLeaveId())
	            .flatMap(leaveSubCategory -> {
	                if (leaveSubCategory != null && leaveSubCategory.getLeaveCategoryId() != null) {
	                    if (leaveSubCategory.getLeaveCategoryId() == 1 || leaveSubCategory.getLeaveCategoryId() == 3) {
	                        return addGeneralAndCompOffLeave(leaveHistoryVO, user1, user2, role);
	                    } else {
	                        return addSpecialLeave(leaveHistoryVO, user1, user2, role);
	                    }
	                } else {
	                    leaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
	                    return Mono.just(leaveHistoryVO);
	                }
	            })
	            .switchIfEmpty(Mono.defer(() -> {
	                leaveHistoryVO.setMessage("leaveType not found");
	                return Mono.just(leaveHistoryVO);
	            }));
	}


	
//	@Override
//	public Mono<LeaveHistoryVO> addLeave(LeaveHistoryVO LeaveHistoryVO, String empCode, String roleName) {
//		
//		Mono<UserResponse> user1ResponseMono = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
//				.bodyToMono(UserResponse.class);
//
//		Mono<UserResponse> user2ResponseMono = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + LeaveHistoryVO.getEmpCode())
//				.retrieve().bodyToMono(UserResponse.class);
//
//		Mono<RoleResponse> roleResponseMono = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-role-by-name/" + roleName).retrieve()
//				.bodyToMono(RoleResponse.class);
//
//		return Mono.zip(user1ResponseMono, user2ResponseMono, roleResponseMono).flatMap(tuple -> {
//			UserResponse user1Response = tuple.getT1();
//			UserResponse user2Response = tuple.getT2();
//			RoleResponse roleResponse = tuple.getT3();
//
//			if (user1Response != null && user1Response.getData() != null) {
//				if (user2Response != null && user2Response.getData() != null) {
//					if (roleResponse != null && roleResponse.getData() != null) {
//
//						UserProfileVO user1 = user1Response.getData();
//						UserProfileVO user2 = user2Response.getData();
//						RoleVO role = roleResponse.getData();
//
//						Mono<LeaveSubCategoryMaster> leaveSubCategoryMaster = leaveSubCategoryMasterRepository
//								.findById(LeaveHistoryVO.getLeaveId());
//
//						return leaveSubCategoryMaster.flatMap(a -> {
//							if (a != null && a.getLeaveCategoryId() != null) {
//								if (a.getLeaveCategoryId() == 1 || a.getLeaveCategoryId() == 3) {
//									return addGeneralAndCompOffLeave(LeaveHistoryVO, user1, user2, role);
//								} else {
//									return addSpecialLeave(LeaveHistoryVO, user1, user2, role);
//								}
//							} else {
//								LeaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
//								return Mono.just(LeaveHistoryVO);
//							}
//						}).switchIfEmpty(Mono.defer(() -> {
//							LeaveHistoryVO.setMessage("leaveType not found");
//							return Mono.just(LeaveHistoryVO);
//						}));
//					} else {
//						LeaveHistoryVO.setMessage("role doesn't exist");
//						return Mono.just(LeaveHistoryVO);
//					}
//				} else {
//					LeaveHistoryVO.setMessage("user doesn't exist");
//					return Mono.just(LeaveHistoryVO);
//				}
//			} else {
//
//				LeaveHistoryVO.setMessage("user doesn't exist");
//				return Mono.just(LeaveHistoryVO);
//			}
//		});
//	}

//	private Flux<LeaveStatus> saveLeaveStatusForApprovers(List<Integer> approverIds, int approverLevel,
//			LeaveHistory savedLeave) {
//		System.out.println(approverLevel);
//		return Flux.fromIterable(approverIds).flatMap(approverId -> {
//			LeaveStatus leaveStatus = new LeaveStatus();
//			leaveStatus.setLeaveId(savedLeave.getId());
//			leaveStatus.setApproverLevel(approverLevel);
//			leaveStatus.setApproverId(approverId);
//			if (approverLevel == 1) {
//				leaveStatus.setStatusId(1);
//			} else {
//				leaveStatus.setStatusId(8);
//			}
//			leaveStatus.setCreatedBy(1);
//			leaveStatus.setCreatedDate(LocalDateTime.now());
//			leaveStatus.setLastModifiedBy(1);
//			leaveStatus.setLastModifiedDate(LocalDateTime.now());
//			System.out.println(leaveStatus);
//			return leaveStatusRepository.save(leaveStatus);
//		});
//	}

	private Flux<LeaveStatus> saveLeaveStatusForApprovers(List<Integer> approverIds, int approverLevel,
			LeaveHistory savedLeave, Integer userId) {
		System.out.println(approverLevel);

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
			System.out.println(leaveStatus);

			return leaveStatusRepository.save(leaveStatus);
		});
	}
	
	@Override
	public Mono<LeaveHistoryVO> addNegetiveLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String role) {
	    List<Integer> satisfyingStatusIds = new ArrayList<>();

	    Mono<UserProfileVO> user2Details = getUser(leaveHistoryVO.getEmpCode());

	    return getUser(empCode).flatMap(user -> {
	        return user2Details.flatMap(user2 -> {
	            return leaveHistoryRepository.findByUserId(user2.getId())
	                .filter(existingLeave ->
	                    !(existingLeave.getToDate().isBefore(leaveHistoryVO.getFromDate()) ||
	                        existingLeave.getFromDate().isAfter(leaveHistoryVO.getToDate()))
	                )
	                .flatMap(existingLeave -> leaveStatusRepository.findByLeaveId(existingLeave.getId())
	                    .filter(leaveStatus -> leaveStatus.getStatusId() != 8)
	                    .collectList()
	                )
	                .flatMap(filteredLeaveStatusList -> {
	                    List<LeaveStatus> latestLeaveStatusList = filteredLeaveStatusList.stream()
	                        .max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
	                        .map(Collections::singletonList)
	                        .orElseGet(Collections::emptyList);


	                    if (!latestLeaveStatusList.isEmpty() &&
	                        (latestLeaveStatusList.get(0).getStatusId() == 1 || latestLeaveStatusList.get(0).getStatusId() == 2
	                            || latestLeaveStatusList.get(0).getStatusId() == 5 || latestLeaveStatusList.get(0).getStatusId() == 7)) {
	                        satisfyingStatusIds.add(latestLeaveStatusList.get(0).getId());
	                    }

	                    return Mono.just(satisfyingStatusIds); // Return the list
	                })
	                .collectList() // Collect all lists into one list
	                .flatMap(collectedSatisfyingStatusIds -> {
	                    boolean allListsEmpty = collectedSatisfyingStatusIds.stream().allMatch(List::isEmpty);

	                    if (!allListsEmpty) {
	                        leaveHistoryVO.setMessage("Leave with coinciding dates already exists");
	                        return Mono.just(leaveHistoryVO);
	                    } else {
	                        return leaveSubCategoryMasterRepository.findById(leaveHistoryVO.getLeaveId())
	                            .flatMap(leaveSubCategoryMaster -> {
	                                if (leaveSubCategoryMaster.getLeaveCategoryId() != null) {
	                                    return getRoleByName(role).flatMap(roleVO -> {
	                                        long noOfWorkingDays = calculateWorkingDays(leaveHistoryVO.getFromDate(),
	                                            leaveHistoryVO.getToDate());

	                                        return deductEmployeeNegetiveLeaveBalance(user.getId(),
	                                                leaveHistoryVO.getLeaveId(), roleVO.getId(),
	                                                (int) noOfWorkingDays)
	                                            .flatMap(leaveBalanceResult -> {
	                                                if ("Insufficient negetive leave balance to apply this leave"
	                                                        .equals(leaveBalanceResult)) {
	                                                    leaveHistoryVO.setMessage(
	                                                            "Insufficient negetive leave balance to apply this leave");
	                                                    return Mono.just(leaveHistoryVO);
	                                                } else {
	                                                    leaveHistoryVO.setUserId(user2.getId());
	                                                    leaveHistoryVO.setMessage("Leave applied successfully");
	                                                    leaveHistoryVO.setNoOfDays((int) noOfWorkingDays);

	                                                    LeaveHistory leaveHistory = commonMapper
	                                                            .mapLeaveHistoryFromVO(leaveHistoryVO);

	                                                    leaveHistory.setCreatedBy(user.getId());
	                                                    leaveHistory.setCreatedDate(LocalDateTime.now());
	                                                    leaveHistory.setLastModifiedBy(user.getId());
	                                                    leaveHistory.setLastModifiedDate(LocalDateTime.now());

	                                                    return leaveHistoryRepository.save(leaveHistory)
	                                                            .flatMap(savedLeave -> {
	                                                                leaveHistoryVO.setId(savedLeave.getId());
	                                                                Flux<LeaveStatus> leaveStatusFlux = Flux.empty();

	                                                                if (leaveHistoryVO.getManagerId() != null) {
	                                                                    leaveStatusFlux = saveLeaveStatusForApprovers(
	                                                                            leaveHistoryVO.getManagerId(), 1,
	                                                                            savedLeave, user.getId());
	                                                                }

	                                                                if (leaveHistoryVO.getAccountHeadId() != null) {
	                                                                    leaveStatusFlux = leaveStatusFlux
	                                                                            .concatWith(saveLeaveStatusForApprovers(
	                                                                                    leaveHistoryVO.getAccountHeadId(),
	                                                                                    2, savedLeave, user.getId()));
	                                                                }

	                                                                if (leaveHistoryVO.getIndiaHeadId() != null) {
	                                                                    leaveStatusFlux = leaveStatusFlux
	                                                                            .concatWith(saveLeaveStatusForApprovers(
	                                                                                    leaveHistoryVO.getIndiaHeadId(), 3,
	                                                                                    savedLeave, user.getId()));
	                                                                }

	                                                                if (leaveHistoryVO.getHrHeadId() != null) {
	                                                                    leaveStatusFlux = leaveStatusFlux
	                                                                            .concatWith(saveLeaveStatusForApprovers(
	                                                                                    leaveHistoryVO.getHrHeadId(), 4,
	                                                                                    savedLeave, user.getId()));
	                                                                }

	                                                                return leaveStatusFlux.then(Mono.just(leaveHistoryVO));
	                                                            });
	                                                }
	                                            });
	                                    });
	                                } else {
	                                    leaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
	                                    return Mono.just(leaveHistoryVO);
	                                }
	                            }).switchIfEmpty(Mono.just(leaveHistoryVO));
	                    }
	                })  .single()
	        	    .cast(LeaveHistoryVO.class);
	        }).switchIfEmpty(Mono.just(leaveHistoryVO));
	    }).switchIfEmpty(Mono.just(leaveHistoryVO));
	}


//	@Override
//	public Mono<LeaveHistoryVO> addNegetiveLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String role) {
//		Mono<UserProfileVO> user2Details = getUser(leaveHistoryVO.getEmpCode());
//		System.out.println("klklk");
//		return getUser(empCode).flatMap(user -> {
//			return user2Details.flatMap(user2 -> {
//				return leaveSubCategoryMasterRepository.findById(leaveHistoryVO.getLeaveId())
//
//						.flatMap(leaveSubCategoryMaster -> {
//							if (leaveSubCategoryMaster.getLeaveCategoryId() != null) {
//								return getRoleByName(role).flatMap(roleVO -> {
//
//									long noOfWorkingDays = calculateWorkingDays(leaveHistoryVO.getFromDate(),
//											leaveHistoryVO.getToDate());
//									return deductEmployeeNegetiveLeaveBalance(user.getId(), leaveHistoryVO.getLeaveId(),
//											roleVO.getId(), (int) noOfWorkingDays).flatMap(leaveBalanceResult -> {
//												if ("Insufficient negetive leave balance to apply this leave"
//														.equals(leaveBalanceResult)) {
//													leaveHistoryVO.setMessage(
//															"Insufficient negetive leave balance to apply this leave");
//													return Mono.just(leaveHistoryVO);
//												} else {
//													leaveHistoryVO.setUserId(user2.getId());
//													leaveHistoryVO.setMessage("Leave applied successfully");
//													leaveHistoryVO.setNoOfDays((int) noOfWorkingDays);
//
//													LeaveHistory leaveHistory = commonMapper
//															.mapLeaveHistoryFromVO(leaveHistoryVO);
//
//													leaveHistory.setCreatedBy(user.getId());
//													leaveHistory.setCreatedDate(LocalDateTime.now());
//													leaveHistory.setLastModifiedBy(user.getId());
//													leaveHistory.setLastModifiedDate(LocalDateTime.now());
//
//													return leaveHistoryRepository.save(leaveHistory)
//															.flatMap(savedLeave -> {
//																leaveHistoryVO.setId(savedLeave.getId());
//																Flux<LeaveStatus> leaveStatusFlux = Flux.empty();
//
//																if (leaveHistoryVO.getManagerId() != null) {
//																	leaveStatusFlux = saveLeaveStatusForApprovers(
//																			leaveHistoryVO.getManagerId(), 1,
//																			savedLeave, user.getId());
//																}
//
//																if (leaveHistoryVO.getAccountHeadId() != null) {
//																	leaveStatusFlux = leaveStatusFlux
//																			.concatWith(saveLeaveStatusForApprovers(
//																					leaveHistoryVO.getAccountHeadId(),
//																					2, savedLeave, user.getId()));
//																}
//
//																if (leaveHistoryVO.getIndiaHeadId() != null) {
//																	leaveStatusFlux = leaveStatusFlux
//																			.concatWith(saveLeaveStatusForApprovers(
//																					leaveHistoryVO.getIndiaHeadId(), 3,
//																					savedLeave, user.getId()));
//																}
//
//																if (leaveHistoryVO.getHrHeadId() != null) {
//																	leaveStatusFlux = leaveStatusFlux
//																			.concatWith(saveLeaveStatusForApprovers(
//																					leaveHistoryVO.getHrHeadId(), 4,
//																					savedLeave, user.getId()));
//																}
//
//																return leaveStatusFlux.then(Mono.just(leaveHistoryVO));
//															});
//												}
//											});
//
//								});
//							} else {
//								leaveHistoryVO.setMessage("leaveType or leaveCategory doesn't exist");
//								return Mono.just(leaveHistoryVO);
//							}
//						}).switchIfEmpty(Mono.just(leaveHistoryVO));
//			}).switchIfEmpty(Mono.just(leaveHistoryVO));
//		}).switchIfEmpty(Mono.just(leaveHistoryVO));
//	}

	public Mono<String> deductEmployeeNegetiveLeaveBalance(Integer userId, Integer leaveId, Integer roleId,
			Integer noOfDays) {
		LOGGER.info("UserProfileServiceImpl: DeductEmployeeNegetiveLeaveBalance() Started");
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance - noOfDays;
			System.out.println(newBalance);
			if (newBalance < 0) {
				return negetiveLeaveConfigRepository.findByLeaveIdAndRoleId(leaveId, roleId).flatMap(negetiveLimit -> {
					if (negetiveLimit.getNegativeAllowed() < Math.abs(newBalance)) {
						System.out.println("pppp");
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
	
//	private Mono<LeaveHistoryVO> addGeneralAndCompOffLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1,
//	        UserProfileVO user2, RoleVO role) {
//	    // Check for existing leave with coinciding dates
//	    return leaveHistoryRepository.findByUserId(user2.getId())
//	        .filter(existingLeave ->
//	            !(existingLeave.getToDate().isBefore(leaveHistoryVO.getFromDate()) ||
//	                existingLeave.getFromDate().isAfter(leaveHistoryVO.getToDate()))
//	        )
//	        .flatMap(existingLeave -> leaveStatusRepository.findByLeaveId(existingLeave.getId())
//	            .filter(leaveStatus -> leaveStatus.getStatusId() != 8)
//	            .collectList()
//	        )
//	        .flatMap(filteredLeaveStatusList -> {
//	            List<LeaveStatus> latestLeaveStatusList = filteredLeaveStatusList.stream()
//	                .max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
//	                .map(Collections::singletonList)
//	                .orElseGet(Collections::emptyList);
//
//
//	            if (!latestLeaveStatusList.isEmpty() &&
//	                (latestLeaveStatusList.get(0).getStatusId() == 1 || latestLeaveStatusList.get(0).getStatusId() == 2
//	                    || latestLeaveStatusList.get(0).getStatusId() == 5 || latestLeaveStatusList.get(0).getStatusId() == 7)) {
//	                leaveHistoryVO.setMessage("Leave with coinciding dates already exists");
//	                return Mono.just(leaveHistoryVO);
//	            } else {
//	                String empLocation = user2.getLocation();
//	                long noOfWorkingDays = calculateWorkingDays(leaveHistoryVO.getFromDate(), leaveHistoryVO.getToDate());
//	                return DeductEmployeeLeaveBalance(user2.getId(), role.getId(), leaveHistoryVO.getLeaveId(),
//	                        (int) noOfWorkingDays).flatMap(leaveBalanceResult -> {
//	                            if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult)) {
//	                                leaveHistoryVO.setMessage("Insufficient leave balance to apply this leave");
//	                                System.out.println("kkk");
//	                                return Mono.just(leaveHistoryVO);
//	                            } else {
//	                                leaveHistoryVO.setUserId(user2.getId());
//	                                leaveHistoryVO.setMessage("Leave added successfully");
//	                                leaveHistoryVO.setNoOfDays((int) noOfWorkingDays);
//	                                LeaveHistory leaveHistory = commonMapper.mapLeaveHistoryFromVO(leaveHistoryVO);
//	                                leaveHistory.setCreatedBy(user1.getId());
//	                                leaveHistory.setCreatedDate(LocalDateTime.now());
//	                                leaveHistory.setLastModifiedBy(user1.getId());
//	                                leaveHistory.setLastModifiedDate(LocalDateTime.now());
//
//	                                return leaveHistoryRepository.save(leaveHistory).flatMap(savedLeave -> {
//	                                    leaveHistoryVO.setId(savedLeave.getId());
//	                                    Flux<LeaveStatus> leaveStatusFlux = Flux.empty();
//
//	                                    if (leaveHistoryVO.getManagerId() != null) {
//	                                        leaveStatusFlux = saveLeaveStatusForApprovers(leaveHistoryVO.getManagerId(), 1,
//	                                                savedLeave, user1.getId());
//	                                    }
//
//	                                    if (leaveHistoryVO.getAccountHeadId() != null) {
//	                                        leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
//	                                                leaveHistoryVO.getAccountHeadId(), 2, savedLeave, user1.getId()));
//	                                    }
//
//	                                    if (leaveHistoryVO.getIndiaHeadId() != null) {
//	                                        leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
//	                                                leaveHistoryVO.getIndiaHeadId(), 3, savedLeave, user1.getId()));
//	                                    }
//
//	                                    if (leaveHistoryVO.getHrHeadId() != null) {
//	                                        leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
//	                                                leaveHistoryVO.getHrHeadId(), 4, savedLeave, user1.getId()));
//	                                    }
//
//	                                    return leaveStatusFlux.then(Mono.just(leaveHistoryVO));
//	                                });
//	                            }
//	                        });
//	            }
//	        })
//	        .single()
//    	    .cast(LeaveHistoryVO.class);
//	}


	private Mono<LeaveHistoryVO> addGeneralAndCompOffLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1,
			UserProfileVO user2, RoleVO role) {
		String empLocation = user2.getLocation();
		long noOfWorkingDays = calculateWorkingDays(leaveHistoryVO.getFromDate(), leaveHistoryVO.getToDate());
		return DeductEmployeeLeaveBalance(user2.getId(), role.getId(), leaveHistoryVO.getLeaveId(),
				(int) noOfWorkingDays).flatMap(leaveBalanceResult -> {
					if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult)) {
						leaveHistoryVO.setMessage("Insufficient leave balance to apply this leave");
						System.out.println("kkk");
						return Mono.just(leaveHistoryVO);
					} else {
						leaveHistoryVO.setUserId(user2.getId());
						leaveHistoryVO.setMessage("Leave added successfully");
						leaveHistoryVO.setNoOfDays((int) noOfWorkingDays);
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
				});
	}
	
	private Mono<LeaveHistoryVO> addSpecialLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1,
	        UserProfileVO user2, RoleVO role) {
	    List<Integer> satisfyingStatusIds = new ArrayList<>();

	    return leaveHistoryRepository.findByUserIdAndLeaveId(user2.getId(), leaveHistoryVO.getLeaveId())
	        .flatMap(existingLeave -> leaveStatusRepository.findByLeaveId(existingLeave.getId())
	            .filter(leaveStatus -> leaveStatus.getStatusId() != 8)
	            .collectList()
	        )
	        .flatMap(filteredLeaveStatusList -> {
	            List<LeaveStatus> latestLeaveStatusList = filteredLeaveStatusList.stream()
	                .max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
	                .map(Collections::singletonList)
	                .orElseGet(Collections::emptyList);


	            if (!latestLeaveStatusList.isEmpty() &&
	                (latestLeaveStatusList.get(0).getStatusId() == 1 || latestLeaveStatusList.get(0).getStatusId() == 2
	                    || latestLeaveStatusList.get(0).getStatusId() == 5 || latestLeaveStatusList.get(0).getStatusId() == 7)) {
	                satisfyingStatusIds.add(latestLeaveStatusList.get(0).getId());
	            }

	            return Mono.just(satisfyingStatusIds); // Return the list
	        })
	        .collectList() // Collect all lists into one list
	        .flatMap(collectedSatisfyingStatusIds -> {
	            boolean allListsEmpty = collectedSatisfyingStatusIds.stream().allMatch(List::isEmpty);

	            if (allListsEmpty) {
	                String empLocation = user2.getLocation();

	                int noOfWorkingDays = (int) calculateWorkingDays(leaveHistoryVO.getFromDate(),
	                        leaveHistoryVO.getToDate());

	                return leaveLimitRepository.findByLeaveIdAndRoleId(leaveHistoryVO.getLeaveId(), role.getId())
	                    .flatMap(leaveLimit -> {
	                        int allocated = leaveLimit.getLimitAllowed();
	                        if (noOfWorkingDays > allocated) {
	                            leaveHistoryVO.setMessage("Duration is greater than the duration allowed");
	                            return Mono.just(leaveHistoryVO);
	                        } else {
	                            leaveHistoryVO.setUserId(user2.getId());
	                            leaveHistoryVO.setMessage("Leave added successfully");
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
	                    });
	            } else {
	                leaveHistoryVO.setMessage("You have already taken this leave");
	                return Mono.just(leaveHistoryVO);
	            }
	        });
	}


//	private Mono<LeaveHistoryVO> addSpecialLeave(LeaveHistoryVO leaveHistoryVO, UserProfileVO user1,
//			UserProfileVO user2, RoleVO role) {
//		return leaveHistoryRepository.findByUserIdAndLeaveId(user2.getId(), leaveHistoryVO.getLeaveId()).hasElements()
//				.flatMap(exists -> {
//					if (exists) {
//						leaveHistoryVO.setMessage("You have already taken this leave");
//						return Mono.just(leaveHistoryVO);
//					} else {
//						String empLocation = user2.getLocation();
//
//						int noOfWorkingDays = (int) calculateWorkingDays(leaveHistoryVO.getFromDate(),
//								leaveHistoryVO.getToDate());
//
//						return leaveLimitRepository.findByLeaveIdAndRoleId(leaveHistoryVO.getLeaveId(), role.getId())
//								.flatMap(leaveLimit -> {
//									int allocated = leaveLimit.getLimitAllowed();
//									if (noOfWorkingDays > allocated) {
//										leaveHistoryVO.setMessage("Duration is greater than the duration allowed");
//
//										return Mono.just(leaveHistoryVO);
//									} else {
//										leaveHistoryVO.setUserId(user2.getId());
//										leaveHistoryVO.setMessage("Leave added successfully");
//										leaveHistoryVO.setNoOfDays(noOfWorkingDays);
//
//										LeaveHistory leaveHistory = commonMapper.mapLeaveHistoryFromVO(leaveHistoryVO);
//										leaveHistory.setCreatedBy(user1.getId());
//										leaveHistory.setCreatedDate(LocalDateTime.now());
//										leaveHistory.setLastModifiedBy(user1.getId());
//										leaveHistory.setLastModifiedDate(LocalDateTime.now());
//
//										return leaveHistoryRepository.save(leaveHistory).flatMap(savedLeave -> {
//											leaveHistoryVO.setId(savedLeave.getId());
//											Flux<LeaveStatus> leaveStatusFlux = Flux.empty();
//
//											if (leaveHistoryVO.getManagerId() != null) {
//												leaveStatusFlux = saveLeaveStatusForApprovers(leaveHistoryVO.getManagerId(), 1,
//														savedLeave, user1.getId());
//											}
//
//											if (leaveHistoryVO.getAccountHeadId() != null) {
//												leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
//														leaveHistoryVO.getAccountHeadId(), 2, savedLeave, user1.getId()));
//											}
//
//											if (leaveHistoryVO.getIndiaHeadId() != null) {
//												leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
//														leaveHistoryVO.getIndiaHeadId(), 3, savedLeave, user1.getId()));
//											}
//
//											if (leaveHistoryVO.getHrHeadId() != null) {
//												leaveStatusFlux = leaveStatusFlux.concatWith(saveLeaveStatusForApprovers(
//														leaveHistoryVO.getHrHeadId(), 4, savedLeave, user1.getId()));
//											}
//
//											return leaveStatusFlux.then(Mono.just(leaveHistoryVO));
//										});
//									}
//								});
//
//					}
//				});
//	}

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

	private long calculateWorkingDays(LocalDate fromDate, LocalDate toDate) {
		long workingDays = 0;
		LocalDate currentDate = fromDate;
		while (!currentDate.isAfter(toDate)) {
			if (currentDate.getDayOfWeek() != DayOfWeek.SATURDAY && currentDate.getDayOfWeek() != DayOfWeek.SUNDAY) {
				workingDays++;
			}
			currentDate = currentDate.plusDays(1);
		}
		return workingDays;
	}

	public Mono<String> DeductEmployeeLeaveBalance(Integer userId, Integer roleId, Integer leaveId, int noOfDays) {
		LOGGER.info("UserProfileServiceImpl : DeductEmployeeLeaveBalance() Started");
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance - noOfDays;
			System.out.println(newBalance);
			if (newBalance < 0) {
				System.out.println("entered");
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

//	@Override
//	public Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode) {
//		System.out.println("hjj");
//		return Flux.fromIterable(leaveHistoryVOList).flatMap(leaveVO -> leaveHistoryRepository.findById(leaveVO.getId())
//				.flatMap(leave -> leaveStatusRepository.findByLeaveId(leave.getId()).flatMap(leaveStatus -> {
//					System.out.println(leaveStatus.getId());
//					if (leave.getFromDate().isAfter(LocalDate.now()) && leaveStatus.getStatusId() == 1) {
//						System.out.println("enetered 1");
//						leaveStatus.setStatusId(4);
//						leaveStatus.setUserComment(leaveVO.getUserComment());
//						return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
//							LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
//							updatedLeaveVO.setMessage("Leave canceled successfully");
//							return Mono.just(updatedLeaveVO);
//						}).flatMap(updatedLeaveVO -> {
//							return webClientBuilder.build().get()
//									.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode)
//									.retrieve().bodyToMono(UserResponse.class).flatMap(userResponse -> {
//										UserProfileVO user = userResponse.getData();
//										return addEmployeeLeaveBalance(leave.getLeaveId(), user.getId(),
//												leave.getNoOfDays()).thenReturn(updatedLeaveVO);
//									});
//						});
//					} else if (leave.getFromDate().isBefore(LocalDate.now()) && leaveStatus.getStatusId() == 1) {
//						System.out.println("enetered 2");
//						leaveStatus.setStatusId(4);
//						leaveStatus.setUserComment(leaveVO.getUserComment());
//						return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
//							LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
//							updatedLeaveVO.setMessage("Leave canceled successfully");
//							return Mono.just(updatedLeaveVO);
//						});
//					} else {
//						LeaveHistoryVO leaveHistory = new LeaveHistoryVO();
//						leaveHistory.setMessage("Leave cannot be canceled");
//						return Mono.just(leaveHistory);
//					}
//				})).switchIfEmpty(Mono.defer(() -> {
//					LeaveHistoryVO leave = new LeaveHistoryVO();
//					leave.setMessage("Leave status not found");
//					return Mono.just(leave);
//				}))).switchIfEmpty(Mono.defer(() -> {
//					LeaveHistoryVO leaveVO = new LeaveHistoryVO();
//					leaveVO.setMessage("Leave not found");
//					return Mono.just(leaveVO);
//				}));
//	}

//	@Override
//	public Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode) {
//		return Flux.fromIterable(leaveHistoryVOList).flatMap(leaveVO -> leaveHistoryRepository.findById(leaveVO.getId())
//				.flatMap(leave -> leaveStatusRepository.findByLeaveId(leave.getId()).flatMap(leaveStatus -> {
//					if (leaveStatus.getStatusId() == 2) {
//						leaveStatus.setStatusId(5);
//						leaveStatus.setUserComment(leaveVO.getUserComment());
//						return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
//							LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
//							updatedLeaveVO.setMessage("Leave canceled successfully");
//							return Mono.just(updatedLeaveVO);
//						});
//					} else if (leaveStatus.getStatusId() == 1) {
//						if (leave.getFromDate().isAfter(LocalDate.now())
//								|| leave.getFromDate().isEqual(LocalDate.now())) {
//							leaveStatus.setStatusId(4);
//							leaveStatus.setUserComment(leaveVO.getUserComment());
//							return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
//								LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
//								updatedLeaveVO.setMessage("Leave canceled successfully");
//								return Mono.just(updatedLeaveVO);
//							}).flatMap(updatedLeaveVO -> {
//								return webClientBuilder.build().get()
//										.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode)
//										.retrieve().bodyToMono(UserResponse.class).flatMap(userResponse -> {
//											UserProfileVO user = userResponse.getData();
//											return addEmployeeLeaveBalance(leave.getLeaveId(), user.getId(),
//													leave.getNoOfDays()).thenReturn(updatedLeaveVO);
//										});
//							});
//						} else if (leave.getFromDate().isBefore(LocalDate.now())) {
//							leaveStatus.setStatusId(5);
//							leaveStatus.setUserComment(leaveVO.getUserComment());
//							return leaveStatusRepository.save(leaveStatus).flatMap(updatedLeaveStatus -> {
//								LeaveHistoryVO updatedLeaveVO = commonMapper.mapLeaveHistoryFromBO(leave);
//								updatedLeaveVO.setMessage("Leave canceled successfully");
//								return Mono.just(updatedLeaveVO);
//							});
//						} else {
//							return Mono.empty();
//						}
//					} else {
//						LeaveHistoryVO leaveHistory = new LeaveHistoryVO();
//						leaveHistory.setMessage("Leave cannot be canceled");
//						return Mono.just(leaveHistory);
//					}
//				}).switchIfEmpty(Mono.defer(() -> {
//					LeaveHistoryVO leaves = new LeaveHistoryVO();
//					leaves.setMessage("Leave status not found");
//					return Mono.just(leaves);
//				}))).switchIfEmpty(Mono.defer(() -> {
//					LeaveHistoryVO leaveVOs = new LeaveHistoryVO();
//					leaveVOs.setMessage("Leave not found");
//					return Mono.just(leaveVOs);
//				})));
//	}

	@Override
	public Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode) {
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
				})));
	}

	private Mono<Void> addEmployeeLeaveBalance(Integer leaveId, Integer userId, Integer noOfDays) {
		LOGGER.info("UserProfileServiceImpl : DeductEmployeeLeaveBalance() Started");
		return leaveBalanceRepository.findByLeaveIdAndUserId(leaveId, userId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalanceLeave();
			int newBalance = balance + noOfDays;
			leaveBalance.setBalanceLeave(newBalance);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}
	
	@Override
	public Flux<LeaveHistoryVO> filterLeaveOfUser(LeaveHistoryVO leaveHistoryVO, String empcode) {
	    return webClientBuilder.build().get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
	            .bodyToMono(UserResponse.class)
	            .flatMapMany(response -> {
	                if (response != null && response.getData() != null) {
	                    UserProfileVO user = response.getData();

	                    Flux<LeaveHistory> leaveHistoryFlux;

	                    if (leaveHistoryVO.getLeaveId() == null) {
	                        leaveHistoryFlux = leaveHistoryRepository
	                                .findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(user.getId(),
	                                        leaveHistoryVO.getFromDate(),
	                                        (leaveHistoryVO.getToDate() != null) ? leaveHistoryVO.getToDate()
	                                                : LocalDate.now());
	                    } else if (leaveHistoryVO.getFromDate() == null) {
	                        leaveHistoryFlux = leaveHistoryRepository.findByUserIdAndLeaveIdAndToDateLessThanEqual(
	                                user.getId(), leaveHistoryVO.getLeaveId(),
	                                (leaveHistoryVO.getToDate() != null) ? leaveHistoryVO.getToDate()
	                                        : LocalDate.now());
	                    } else {
	                        leaveHistoryFlux = leaveHistoryRepository
	                                .findByUserIdAndLeaveIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(
	                                        user.getId(), leaveHistoryVO.getLeaveId(), leaveHistoryVO.getFromDate(),
	                                        (leaveHistoryVO.getToDate() != null) ? leaveHistoryVO.getToDate()
	                                                : LocalDate.now());
	                    }

	                    return leaveHistoryFlux.flatMap(leaveHistory -> {
	                        Flux<LeaveStatusVO> leaveStatusFlux = getLeaveStatusFlux(leaveHistory);
	                        return getLeaveHistoryVO(leaveHistory, leaveStatusFlux);
	                    }).sort(Comparator.comparing(LeaveHistoryVO::getId).reversed());
	                } else {
	                    return Flux.empty();
	                }
	            });
	}



//	@Override
//	public Flux<LeaveHistoryVO> filterLeaveOfUser(LeaveHistoryVO leaveHistoryVO, String empcode) {
//		return webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//
//						Flux<LeaveHistory> leaveHistoryFlux;
//
//						if (leaveHistoryVO.getLeaveId() == null) {
//							leaveHistoryFlux = leaveHistoryRepository
//									.findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(user.getId(),
//											leaveHistoryVO.getFromDate(),
//											(leaveHistoryVO.getToDate() != null) ? leaveHistoryVO.getToDate()
//													: LocalDate.now());
//						} else if (leaveHistoryVO.getFromDate() == null) {
//							leaveHistoryFlux = leaveHistoryRepository.findByUserIdAndLeaveIdAndToDateLessThanEqual(
//									user.getId(), leaveHistoryVO.getLeaveId(),
//									(leaveHistoryVO.getToDate() != null) ? leaveHistoryVO.getToDate()
//											: LocalDate.now());
//						}
//
//				else {
//							leaveHistoryFlux = leaveHistoryRepository
//									.findByUserIdAndLeaveIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(
//											user.getId(), leaveHistoryVO.getLeaveId(), leaveHistoryVO.getFromDate(),
//											(leaveHistoryVO.getToDate() != null) ? leaveHistoryVO.getToDate()
//													: LocalDate.now());
//						}
//						return leaveHistoryFlux.flatMap(leaveHistory -> {
//							return leaveStatusRepository.findByLeaveId(leaveHistory.getId()).flatMap(leaveStatus -> {
//								return statusMasterRepository.findById(leaveStatus.getStatusId())
//										.flatMap(statusMaster -> {
//											return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId())
//													.map(leaveSubCategory -> {
//														LeaveHistoryVO finalLeaveHistoryVO = commonMapper
//																.mapLeaveHistoryFromBO(leaveHistory);
//														finalLeaveHistoryVO.setLeaveSubCategory(
//																leaveSubCategory.getLeaveSubCategory());
//														finalLeaveHistoryVO
//																.setLeaveStatus(statusMaster.getStatusName());
//														finalLeaveHistoryVO
//																.setUserComment(leaveStatus.getUserComment());
//														finalLeaveHistoryVO
//																.setApproverComment(leaveStatus.getApproverComment());
//														return finalLeaveHistoryVO;
//													});
//										});
//							});
//						}).sort(Comparator.comparing(LeaveHistoryVO::getId).reversed());
//					} else {
//						return Flux.empty();
//					}
//				});
//	}

	@Override
	public Flux<LeaveHistoryVO> getAllLeaveOfUser(String empcode) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return leaveHistoryRepository.findByUserId(user.getId())
								.flatMap(leaveHistory -> leaveStatusRepository.findByLeaveId(leaveHistory.getId())
										.flatMap(leaveStatus -> statusMasterRepository
												.findById(leaveStatus.getStatusId())
												.flatMap(statusMaster -> webClientBuilder.build().get()
														.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/"
																+ leaveStatus.getApproverId())
														.retrieve().bodyToMono(UserResponse.class)
														.flatMap(approverResponse -> leaveSubCategoryMasterRepository
																.findById(leaveHistory.getLeaveId())
																.map(leaveSubCategory -> {
																	UserProfileVO approver = approverResponse.getData();
																	LeaveHistoryVO leaveHistoryVO = commonMapper
																			.mapLeaveHistoryFromBO(leaveHistory);
																	leaveHistoryVO.setLeaveSubCategory(
																			leaveSubCategory.getLeaveSubCategory());
																	leaveHistoryVO.setLeaveStatus(
																			statusMaster.getStatusName());
																	leaveHistoryVO.setUserComment(
																			leaveStatus.getUserComment());
																	leaveHistoryVO.setApproverComment(
																			leaveStatus.getApproverComment());
																	leaveHistoryVO.setAppliedDate(leaveHistory
																			.getCreatedDate().toLocalDate());
																	if (approver != null) {
																		leaveHistoryVO
																				.setApproverName(approver.getFirstName()
																						+ " " + approver.getLastName());
																	}
																	return leaveHistoryVO;
																})))))
								.collectSortedList(Comparator.comparing(LeaveHistoryVO::getId))
								.subscribeOn(Schedulers.parallel()).flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(LeaveHistoryVO::getId).reversed());
					} else {
						return Flux.empty();
					}
				});
	}
	
	@Override
	public Flux<LeaveHistoryVO> getAllLeaveOfUserForCancellation(String empcode) {
	    return webClientBuilder.build().get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
	            .bodyToMono(UserResponse.class)
	            .flatMapMany(response -> {
	                if (response != null && response.getData() != null) {
	                    UserProfileVO user = response.getData();
	                    return leaveHistoryRepository.findByUserId(user.getId())
	                            .flatMap(leaveHistory -> {
	                                Flux<LeaveStatusVO> leaveStatusFlux = getLeaveStatusFlux(leaveHistory);

	                                return getLeaveHistoryVOForCancellation(leaveHistory, leaveStatusFlux);
	                            })
	                            .collectSortedList(Comparator.comparing(LeaveHistoryVO::getId))
	                            .flatMapMany(Flux::fromIterable)
	                            .sort(Comparator.comparing(LeaveHistoryVO::getId).reversed());
	                } else {
	                    return Flux.empty();
	                }
	            })
	            .onErrorResume(throwable -> {
	                return Flux.empty();
	            });
	}

	@Override
	public Flux<LeaveHistoryVO> getAllLeaveOfUserWithApproverDetails(String empcode) {
	    return webClientBuilder.build().get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
	            .bodyToMono(UserResponse.class)
	            .flatMapMany(response -> {
	                if (response != null && response.getData() != null) {
	                    UserProfileVO user = response.getData();
	                    return leaveHistoryRepository.findByUserId(user.getId())
	                            .flatMap(leaveHistory -> {
	                                Flux<LeaveStatusVO> leaveStatusFlux = getLeaveStatusFlux(leaveHistory);

	                                return getLeaveHistoryVO(leaveHistory, leaveStatusFlux);
	                            })
	                            .collectSortedList(Comparator.comparing(LeaveHistoryVO::getId))
	                            .flatMapMany(Flux::fromIterable)
	                            .sort(Comparator.comparing(LeaveHistoryVO::getId).reversed());
	                } else {
	                    return Flux.empty();
	                }
	            })
	            .onErrorResume(throwable -> {
	                return Flux.empty();
	            });
	}

	private Flux<LeaveStatusVO> getLeaveStatusFlux(LeaveHistory leaveHistory) {
	    Flux<LeaveStatus> leaveStatusFlux = leaveStatusRepository.findByLeaveId(leaveHistory.getId());

	    return leaveStatusFlux.flatMap(leaveStatus -> statusMasterRepository.findById(leaveStatus.getStatusId())
	            .flatMap(statusMaster -> webClientBuilder.build().get()
	                    .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/" + leaveStatus.getApproverId())
	                    .retrieve().bodyToMono(UserResponse.class)
	                    .flatMap(this::getApproverUserProfile)
	                    .map(approver -> {
	                        LeaveStatusVO leaveStatusVO = commonMapper.mapLeaveStatusFromBO(leaveStatus);
	                        if(!(leaveStatusVO.getStatusId() == 1 || leaveStatusVO.getStatusId() == 5 ||leaveStatusVO.getStatusId() == 8) )
	                        {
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
	    return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId())
	            .flatMap(leaveSubCategory -> {
	                return leaveStatusRepository.findByLeaveId(leaveHistory.getId())
	                        .filter(leaveStatus -> leaveStatus.getStatusId() != 8)
	                        .collectList()
	                        .flatMap(filteredLeaveStatusList -> {
	                            if (!filteredLeaveStatusList.isEmpty()) {
	                                LeaveStatus latestLeaveStatus = filteredLeaveStatusList.stream()
	                                        .max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
	                                        .orElse(null);

	                                return statusMasterRepository.findById(latestLeaveStatus.getStatusId())
	                                        .flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
	                                        .defaultIfEmpty("")
	                                        .map(leaveStatus -> {
	                                            LeaveHistoryVO originalLeaveHistory = commonMapper.mapLeaveHistoryFromBO(leaveHistory);
	                                            originalLeaveHistory.setLeaveSubCategory(leaveSubCategory.getLeaveSubCategory());
	                                            originalLeaveHistory.setAppliedDate(leaveHistory.getCreatedDate().toLocalDate());
	                                            originalLeaveHistory.setLeaveStatus(leaveStatus);

	                                            return originalLeaveHistory;
	                                        })
	                                        .flatMap(originalLeaveHistory -> leaveStatusFlux.collectList()
	                                                .map(combinedList -> {
	                                                    originalLeaveHistory.setLeaveStatusFlux(Flux.fromIterable(combinedList));
	                                                    return originalLeaveHistory;
	                                                }));
	                            } else {
	                                return Mono.justOrEmpty(new LeaveHistoryVO());
	                            }
	                        });
	            });
	}
	
	private Mono<LeaveHistoryVO> getLeaveHistoryVOForCancellation(LeaveHistory leaveHistory,
	        Flux<LeaveStatusVO> leaveStatusFlux) {
	    return leaveStatusRepository.findByLeaveId(leaveHistory.getId())
	            .filter(leaveStatus -> leaveStatus.getStatusId() != 8)
	            .collectList()
	            .flatMap(filteredLeaveStatusList -> {
	                if (!filteredLeaveStatusList.isEmpty()) {
	                    LeaveStatus latestLeaveStatus = filteredLeaveStatusList.stream()
	                            .max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
	                            .orElse(null);

	                    if (latestLeaveStatus != null && (latestLeaveStatus.getStatusId() == 2
	                            || latestLeaveStatus.getStatusId() == 1)) {
	                        return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId())
	                                .flatMap(leaveSubCategory -> {
	                                    return statusMasterRepository.findById(latestLeaveStatus.getStatusId())
	                                            .flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
	                                            .defaultIfEmpty("")
	                                            .map(leaveStatus -> {
	                                                LeaveHistoryVO originalLeaveHistory = commonMapper
	                                                        .mapLeaveHistoryFromBO(leaveHistory);
	                                                originalLeaveHistory
	                                                        .setLeaveSubCategory(leaveSubCategory.getLeaveSubCategory());
	                                                originalLeaveHistory
	                                                        .setAppliedDate(leaveHistory.getCreatedDate().toLocalDate());
	                                                originalLeaveHistory.setLeaveStatus(leaveStatus);

	                                                return originalLeaveHistory;
	                                            })
	                                            .flatMap(originalLeaveHistory -> leaveStatusFlux.collectList()
	                                                    .map(combinedList -> {
	                                                        originalLeaveHistory
	                                                                .setLeaveStatusFlux(Flux.fromIterable(combinedList));
	                                                        return originalLeaveHistory;
	                                                    }));
	                                });
	                    } else {
	                        return Mono.empty();
	                    }
	                } else {
	                    return Mono.empty();
	                }
	            });
	}


//	@Override
//	public Flux<LeaveHistoryVO> getAllLeaveOfUserForCancellation(String empcode) {
//		return webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						return leaveHistoryRepository.findByUserId(user.getId()).flatMap(leaveHistory -> {
//							return leaveStatusRepository.findByLeaveId(leaveHistory.getId())
//									.filter(leaveStatus -> !(leaveStatus.getStatusId() == 8)).collectList()
//									.flatMap(filteredLeaveStatusList -> {
//										if (!filteredLeaveStatusList.isEmpty()) {
//											LeaveStatus latestLeaveStatus = filteredLeaveStatusList.stream()
//													.max(Comparator.comparing(LeaveStatus::getLastModifiedDate))
//													.orElse(null);
//											if (latestLeaveStatus.getStatusId() == 2
//													|| latestLeaveStatus.getStatusId() == 1) {
//												return statusMasterRepository.findById(latestLeaveStatus.getStatusId())
//														.flatMap(statusMaster -> {
//															return leaveSubCategoryMasterRepository
//																	.findById(leaveHistory.getLeaveId())
//																	.map(leaveSubCategory -> {
//																		LeaveHistoryVO leaveHistoryVO = commonMapper
//																				.mapLeaveHistoryFromBO(leaveHistory);
//																		leaveHistoryVO.setUserComment(
//																				latestLeaveStatus.getUserComment());
//																		leaveHistoryVO.setLeaveStatus(
//																				statusMaster.getStatusName());
//																		leaveHistoryVO.setLeaveSubCategory(
//																				leaveSubCategory.getLeaveSubCategory());
//																		return leaveHistoryVO;
//																	});
//														});
//
//											} else {
//												return Mono.empty();
//											}
//
//										} else {
//											return Mono.empty();
//										}
//									});
//						}).sort(Comparator.comparing(LeaveHistoryVO::getId).reversed());
//					} else {
//						return Flux.empty();
//					}
//				});
//	}

	public Mono<Void> updateLeaveAllocation(LeaveHistoryVO leaveHistoryVO, Integer userId) {
		return systemConfigRepository.findByModuleNameAndConstantName("LEAVE", "LEAVE_APPROVAL_LEVEL")
				.flatMap(systemConfig -> {
					Integer approverLevel = systemConfig.getConstantValue();
					if (approverLevel == 1) {
						return leaveStatusRepository.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 1)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2).flatMap(allStatusIdIsOne -> {
									if (allStatusIdIsOne) {
										LeaveAllocation leaveAllocation = new LeaveAllocation();
										leaveAllocation.setLeaveId(leaveHistoryVO.getLeaveId());
										leaveAllocation.setUserId(leaveHistoryVO.getUserId());
										leaveAllocation.setNoOfLeaveInDays(leaveHistoryVO.getNoOfDays());
										leaveAllocation.setCreatedBy(userId);
										leaveAllocation.setCreatedDate(LocalDateTime.now());
										leaveAllocation.setLastModifiedBy(userId);
										leaveAllocation.setLastModifiedDate(LocalDateTime.now());
										return leaveAllocationRepository.save(leaveAllocation).then();
									} else {
										return Mono.empty();
									}
								});
					} else if (approverLevel == 2) {
						Mono<Boolean> statusCheck1 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 1)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						Mono<Boolean> statusCheck2 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 2)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						return Mono.zip(statusCheck1, statusCheck2).flatMap(tuple -> {
							boolean allStatusIdIsOne1 = tuple.getT1();
							boolean allStatusIdIsOne2 = tuple.getT2();

							if (allStatusIdIsOne1 && allStatusIdIsOne2) {
								LeaveAllocation leaveAllocation = new LeaveAllocation();
								leaveAllocation.setLeaveId(leaveHistoryVO.getLeaveId());
								leaveAllocation.setUserId(leaveHistoryVO.getUserId());
								leaveAllocation.setNoOfLeaveInDays(leaveHistoryVO.getNoOfDays());
								leaveAllocation.setCreatedBy(userId);
								leaveAllocation.setCreatedDate(LocalDateTime.now());
								leaveAllocation.setLastModifiedBy(userId);
								leaveAllocation.setLastModifiedDate(LocalDateTime.now());
								return leaveAllocationRepository.save(leaveAllocation).then();
							} else {
								return Mono.empty();
							}
						});
					} else if (approverLevel == 3) {
						Mono<Boolean> statusCheck1 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 1)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						Mono<Boolean> statusCheck2 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 2)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						Mono<Boolean> statusCheck3 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 3)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						return Mono.zip(statusCheck1, statusCheck2, statusCheck3).flatMap(tuple -> {
							boolean allStatusIdIsOne1 = tuple.getT1();
							boolean allStatusIdIsOne2 = tuple.getT2();
							boolean allStatusIdIsOne3 = tuple.getT3();

							if (allStatusIdIsOne1 && allStatusIdIsOne2 && allStatusIdIsOne3) {
								LeaveAllocation leaveAllocation = new LeaveAllocation();
								leaveAllocation.setLeaveId(leaveHistoryVO.getLeaveId());
								leaveAllocation.setUserId(leaveHistoryVO.getUserId());
								leaveAllocation.setNoOfLeaveInDays(leaveHistoryVO.getNoOfDays());
								leaveAllocation.setCreatedBy(userId);
								leaveAllocation.setCreatedDate(LocalDateTime.now());
								leaveAllocation.setLastModifiedBy(userId);
								leaveAllocation.setLastModifiedDate(LocalDateTime.now());
								return leaveAllocationRepository.save(leaveAllocation).then();
							} else {
								return Mono.empty();
							}
						});
					} else if (approverLevel == 4) {
						Mono<Boolean> statusCheck1 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 1)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						Mono<Boolean> statusCheck2 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 2)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						Mono<Boolean> statusCheck3 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 3)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						Mono<Boolean> statusCheck4 = leaveStatusRepository
								.findByLeaveIdAndApproverLevel(leaveHistoryVO.getId(), 4)
								.all(leaveStatus -> leaveStatus.getStatusId() == 2);

						return Mono.zip(statusCheck1, statusCheck2, statusCheck3, statusCheck4).flatMap(tuple -> {
							boolean allStatusIdIsOne1 = tuple.getT1();
							boolean allStatusIdIsOne2 = tuple.getT2();
							boolean allStatusIdIsOne3 = tuple.getT3();
							boolean allStatusIdIsOne4 = tuple.getT4();

							if (allStatusIdIsOne1 && allStatusIdIsOne2 && allStatusIdIsOne3 && allStatusIdIsOne4) {
								LeaveAllocation leaveAllocation = new LeaveAllocation();
								leaveAllocation.setLeaveId(leaveHistoryVO.getLeaveId());
								leaveAllocation.setUserId(leaveHistoryVO.getUserId());
								leaveAllocation.setNoOfLeaveInDays(leaveHistoryVO.getNoOfDays());
								leaveAllocation.setCreatedBy(userId);
								leaveAllocation.setCreatedDate(LocalDateTime.now());
								leaveAllocation.setLastModifiedBy(userId);
								leaveAllocation.setLastModifiedDate(LocalDateTime.now());
								return leaveAllocationRepository.save(leaveAllocation).then();
							} else {
								return Mono.empty();
							}
						});
					} else {
						return Mono.empty();
					}
				});
	}

	@Override
	public Flux<LeaveHistoryVO> approveLeave(List<LeaveHistoryVO> leaveHistoryVOs, String empcode, String role) {
	    LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Started");

	    Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
	            .bodyToMono(UserResponse.class).flatMap(response -> {
	                if (response != null && response.getData() != null) {
	                    return Mono.just(response.getData());
	                } else {
	                    return Mono.empty();
	                }
	            });

	    Mono<SystemConfig> approverLevelMono = systemConfigRepository.findByModuleNameAndConstantName("LEAVE",
	            "LEAVE_APPROVAL_LEVEL");

	    return userResponseMono.zipWith(approverLevelMono).flatMapMany(tuple -> {
	        UserProfileVO userProfile = tuple.getT1();
	        SystemConfig approverLevel = tuple.getT2();
	        AtomicInteger highestLevel = new AtomicInteger(0);

	        return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
	                .findByLeaveIdAndApproverId(requests.getId(), userProfile.getId()).flatMap(foundOutObject -> {
	                    if (foundOutObject != null) {
	                        highestLevel.set(Math.max(highestLevel.get(), foundOutObject.getApproverLevel()));
	                        System.out.println(highestLevel.get());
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
	                                .doOnNext(a -> System.out.println(requests.getId() + " " + level)).collectList()
	                                .flatMapMany(nextApproverStatusList -> {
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
	                                        requests.setFinal(false);
	                                        return Mono.just(requests);
	                                    }
	                                });
	                    } else {
	                        requests.setFinal(true);
	                        return Mono.just(requests);
	                    }
	                })).switchIfEmpty(Mono.defer(() -> {
	                    LOGGER.error("User not found for empcode: {}", empcode);
	                    return Mono.error(new RuntimeException("User not found"));
	                })))
	                .switchIfEmpty(Mono.defer(() -> {
	                    LOGGER.error("User not found for empcode: {}", empcode);
	                    return Mono.error(new RuntimeException("User not found"));
	                }));
	    }).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Completed"));
	}


//	@Override
//	public Flux<LeaveHistoryVO> approveLeave(List<LeaveHistoryVO> leaveHistoryVOs, String empcode, String role) {
//		LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Started");
//
//		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
//				.bodyToMono(UserResponse.class).flatMap(response -> {
//					if (response != null && response.getData() != null) {
//						return Mono.just(response.getData());
//					} else {
//						return Mono.empty();
//					}
//				});
//		
//		Mono<SystemConfig> approverLevel = systemConfigRepository.findByModuleNameAndConstantName("LEAVE", "LEAVE_APPROVAL_LEVEL");               
//		
//				AtomicInteger highestLevel = new AtomicInteger(0);
//
//		return Flux.fromIterable(leaveHistoryVOs)
//				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
//						.findByLeaveIdAndApproverId(requests.getId(), userProfile.getId()).flatMap(foundOutObject -> {
//							if (foundOutObject != null) {
//								highestLevel.set(Math.max(highestLevel.get(), foundOutObject.getApproverLevel()));
//								System.out.println(highestLevel.get());
//								return leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(),
//										foundOutObject.getApproverLevel()).flatMap(nextLeaveStatus -> {
//											nextLeaveStatus.setStatusId(2);
//											nextLeaveStatus.setApproverComment(requests.getApproverComment());
//											nextLeaveStatus.setLastModifiedDate(LocalDateTime.now());
//											nextLeaveStatus.setLastModifiedBy(userProfile.getId());
//											return leaveStatusRepository.save(nextLeaveStatus).thenReturn(requests);
//										});
//							} else {
//								return Mono.empty();
//							}
//						}).thenMany(Mono.fromCallable(() -> highestLevel.get()).flatMapMany(level -> {
//							if (level != 4) {
//								return leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
//										.doOnNext(a -> System.out.println(requests.getId() + " " + level)).collectList()
//										.flatMapMany(nextApproverStatusList -> {
//											if (!nextApproverStatusList.isEmpty()) {
//												return Flux.fromIterable(nextApproverStatusList)
//														.flatMap(nextApproverStatus -> {
//															if (nextApproverStatus.getStatusId() == 8) {
//																nextApproverStatus.setStatusId(1);
//															}
//															return leaveStatusRepository.save(nextApproverStatus);
//														}).then(Mono.just(requests));
//											} else {
//												requests.setFinal(false);
//												return Mono.just(requests);
//											}
//										});
//							} else {
//								requests.setFinal(true);
//								return Mono.just(requests);
//							}
//						})).switchIfEmpty(Mono.defer(() -> {
//							LOGGER.error("User not found for empcode: {}", empcode);
//							return Mono.error(new RuntimeException("User not found"));
//						}))).switchIfEmpty(Mono.defer(() -> {
//							LOGGER.error("User not found for empcode: {}", empcode);
//							return Mono.error(new RuntimeException("User not found"));})))
//				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Completed"));
//	}

	@Override
	public Flux<LeaveHistoryVO> approveLeaveByManager(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 1).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(2);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							AtomicInteger highestLevel = new AtomicInteger(leaveStatus.getApproverLevel());

							return leaveStatusRepository.save(leaveStatus)

									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {
													highestLevel.set(Math.max(highestLevel.get(),
															foundOutObject.getApproverLevel()));
													System.out.println(highestLevel.get());
													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(2);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}))
									.thenMany(Mono.fromCallable(() -> highestLevel.get())
											.flatMapMany(level -> leaveStatusRepository
													.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
													.doOnNext(a -> System.out.println(requests.getId() + " " + level))
													.collectList().flatMapMany(nextApproverStatusList -> {
														if (!nextApproverStatusList.isEmpty()) {
															return Flux.fromIterable(nextApproverStatusList)
																	.flatMap(nextApproverStatus -> {
																		if (nextApproverStatus.getStatusId() == 8) {
																			nextApproverStatus.setStatusId(1);
																		}
																		return leaveStatusRepository
																				.save(nextApproverStatus);
																	}).then(Mono.just(requests));
														} else {
															return Mono.just(requests);
														}
													})));
						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Completed"));
	}

//	@Override
//	public Flux<LeaveHistoryVO> approveLeaveByManager(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
//	    LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByManager Started");
//	    Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
//	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
//	            .bodyToMono(UserResponse.class).flatMap(response -> {
//	                if (response != null && response.getData() != null) {
//	                    return Mono.just(response.getData());
//	                } else {
//	                    return Mono.empty();
//	                }
//	            });
//	    
//	    return Flux.fromIterable(leaveHistoryVOs).flatMap(requests ->
//	        userResponseMono.flatMapMany(userProfile ->
//	            leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(), 1).flatMap(leaveStatus -> {
//	                leaveStatus.setStatusId(2);
//	                leaveStatus.setApproverComment(requests.getApproverComment());
//	                leaveStatus.setLastModifiedDate(LocalDateTime.now());
//	                leaveStatus.setLastModifiedBy(userProfile.getId());
//
//	                return leaveStatusRepository.save(leaveStatus).flatMap(updatedApprovalStatus ->
//	                    leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(), 2)
//	                            .collectList()
//	                            .flatMap(nextApproverStatusList -> {
//	                                if (!nextApproverStatusList.isEmpty()) {
//	                                    return Flux.fromIterable(nextApproverStatusList)
//	                                            .flatMap(nextApproverStatus -> {
//	                                            	if(nextApproverStatus.getStatusId() == 8) {
//	                                            		nextApproverStatus.setStatusId(1);
//	                                            	}
//	                                                return leaveStatusRepository.save(nextApproverStatus);
//	                                            })
//	                                            .then(Mono.just(requests));
//	                                } else {
//	                                    return Mono.just(requests);
//	                                }
//	                            })
//	                );
//	            }).switchIfEmpty(Mono.defer(() -> {
//	                LOGGER.error("User not found for empcode: {}", empcode);
//	                return Mono.error(new RuntimeException("User not found"));
//	            }))
//	        )
//	    );
//	}

	@Override
	public Flux<LeaveHistoryVO> approveLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByAccountHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 2).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(2);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							AtomicInteger highestLevel = new AtomicInteger(leaveStatus.getApproverLevel());

							return leaveStatusRepository.save(leaveStatus)
									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {
													highestLevel.set(Math.max(highestLevel.get(),
															foundOutObject.getApproverLevel()));

													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(2);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}))
									.thenMany(Mono.fromCallable(() -> highestLevel.get())
											.flatMapMany(level -> leaveStatusRepository
													.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
													.doOnNext(a -> System.out.println(requests.getId() + " " + level))
													.collectList().flatMapMany(nextApproverStatusList -> {
														if (!nextApproverStatusList.isEmpty()) {
															return Flux.fromIterable(nextApproverStatusList)
																	.flatMap(nextApproverStatus -> {
																		if (nextApproverStatus.getStatusId() == 8) {
																			nextApproverStatus.setStatusId(1);
																		}
																		return leaveStatusRepository
																				.save(nextApproverStatus);
																	}).then(Mono.just(requests));
														} else {
															return Mono.just(requests);
														}
													})));
						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByAccountHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> approveLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByIndiaHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 3).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(2);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							AtomicInteger highestLevel = new AtomicInteger(leaveStatus.getApproverLevel());

							return leaveStatusRepository.save(leaveStatus)
									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {
													highestLevel.set(Math.max(highestLevel.get(),
															foundOutObject.getApproverLevel()));

													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(2);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}))
									.thenMany(Mono.fromCallable(() -> highestLevel.get())
											.flatMapMany(level -> leaveStatusRepository
													.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
													.doOnNext(a -> System.out.println(requests.getId() + " " + level))
													.collectList().flatMapMany(nextApproverStatusList -> {
														if (!nextApproverStatusList.isEmpty()) {
															return Flux.fromIterable(nextApproverStatusList)
																	.flatMap(nextApproverStatus -> {
																		if (nextApproverStatus.getStatusId() == 8) {
																			nextApproverStatus.setStatusId(1);
																		}
																		return leaveStatusRepository
																				.save(nextApproverStatus);
																	}).then(Mono.just(requests));
														} else {
															return Mono.just(requests);
														}
													})));
						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByIndiaHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> approveLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByHrHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 4).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(2);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							return leaveStatusRepository.save(leaveStatus)
									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {

													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(2);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}));

						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveLeaveByHrHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> rejectLeave(List<LeaveHistoryVO> leaveHistoryVOs, String empcode, String role) {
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
							System.out.println(highestLevel.get());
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
	public Flux<LeaveHistoryVO> rejectLeaveByManager(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByManager Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 1).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(3);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus)
								.then(addEmployeeLeaveBalanceForLeaveRejection(requests.getLeaveId(),
										requests.getUserId(), requests.getNoOfDays(), userProfile.getId()))
								.then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByManager Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> rejectLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByAccountHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 2).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(3);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus)
								.then(addEmployeeLeaveBalanceForLeaveRejection(requests.getLeaveId(),
										requests.getUserId(), requests.getNoOfDays(), userProfile.getId()))
								.then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByAccountHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> rejectLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByIndiaHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 3).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(3);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus)
								.then(addEmployeeLeaveBalanceForLeaveRejection(requests.getLeaveId(),
										requests.getUserId(), requests.getNoOfDays(), userProfile.getId()))
								.then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByIndiaHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> rejectLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByHrHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 4).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(3);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus)
								.then(addEmployeeLeaveBalanceForLeaveRejection(requests.getLeaveId(),
										requests.getUserId(), requests.getNoOfDays(), userProfile.getId()))
								.then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectLeaveByHrHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> approveCancelLeaveByManager(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByManager Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 1).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(4);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							AtomicInteger highestLevel = new AtomicInteger(leaveStatus.getApproverLevel());

							return leaveStatusRepository.save(leaveStatus)
									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {
													highestLevel.set(Math.max(highestLevel.get(),
															foundOutObject.getApproverLevel()));

													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(4);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}))

									.thenMany(Mono.fromCallable(() -> highestLevel.get())
											.flatMapMany(level -> leaveStatusRepository
													.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
													.doOnNext(a -> System.out.println(requests.getId() + " " + level))
													.collectList().flatMapMany(nextApproverStatusList -> {
														if (!nextApproverStatusList.isEmpty()) {
															return Flux.fromIterable(nextApproverStatusList)
																	.flatMap(nextApproverStatus -> {

																		nextApproverStatus.setStatusId(5);

																		return leaveStatusRepository
																				.save(nextApproverStatus);
																	})
																	.then(addEmployeeLeaveBalanceForCancelLeaveApproval(
																			requests.getLeaveId(), requests.getUserId(),
																			requests.getNoOfDays(), highestLevel.get()))
																	.then(Mono.just(requests));
														} else {
															return Mono.just(requests);
														}
													})));
						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByManager Completed"));
	}

//
//	@Override
//	public Flux<LeaveHistoryVO> approveCancelLeaveByManager(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
//		LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByManager Started");
//
//		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
//				.bodyToMono(UserResponse.class).flatMap(response -> {
//					if (response != null && response.getData() != null) {
//						return Mono.just(response.getData());
//					} else {
//						return Mono.empty();
//					}
//				});
//
//		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
//				.findByLeaveIdAndApproverLevel(requests.getId(), 1).flatMap(leaveStatus -> {
//					leaveStatus.setStatusId(4);
//					leaveStatus.setApproverComment(requests.getApproverComment());
//					leaveStatus.setLastModifiedDate(LocalDateTime.now());
//					return userResponseMono.flatMap(userProfile -> {
//						leaveStatus.setLastModifiedBy(userProfile.getId());
//						return leaveStatusRepository.save(leaveStatus).flatMap(updatedApprovalStatus -> {
//							return leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(), 2)
//									.collectList().flatMap(nextApproverStatusList -> {
//										if (!nextApproverStatusList.isEmpty()) {
//											return Flux.fromIterable(nextApproverStatusList)
//													.flatMap(nextApproverStatus -> {
//														nextApproverStatus.setStatusId(5);
//														return leaveStatusRepository.save(nextApproverStatus);
//													})
//													.then(addEmployeeLeaveBalanceForCancelLeaveApproval(
//															requests.getLeaveId(), requests.getUserId(),
//															requests.getNoOfDays(), updatedApprovalStatus.getApproverLevel()))
//													.then(Mono.just(requests));
//										} else {
//											return Mono.just(requests);
//										}
//									});
//						});
//					}).switchIfEmpty(Mono.defer(() -> {
//						LOGGER.error("User not found for empcode: {}", empcode);
//						return Mono.error(new RuntimeException("User not found"));
//					}));
//				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByManager Completed"));
//	}

	@Override
	public Flux<LeaveHistoryVO> approveCancelLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByAccountHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 2).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(4);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							AtomicInteger highestLevel = new AtomicInteger(leaveStatus.getApproverLevel());

							return leaveStatusRepository.save(leaveStatus)
									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {
													highestLevel.set(Math.max(highestLevel.get(),
															foundOutObject.getApproverLevel()));

													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(4);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}))
									.thenMany(Mono.fromCallable(() -> highestLevel.get())
											.flatMapMany(level -> leaveStatusRepository
													.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
													.doOnNext(a -> System.out.println(requests.getId() + " " + level))
													.collectList().flatMapMany(nextApproverStatusList -> {
														if (!nextApproverStatusList.isEmpty()) {
															return Flux.fromIterable(nextApproverStatusList)
																	.flatMap(nextApproverStatus -> {

																		nextApproverStatus.setStatusId(5);

																		return leaveStatusRepository
																				.save(nextApproverStatus);
																	})
																	.then(addEmployeeLeaveBalanceForCancelLeaveApproval(
																			requests.getLeaveId(), requests.getUserId(),
																			requests.getNoOfDays(), highestLevel.get()))
																	.then(Mono.just(requests));
														} else {
															return Mono.just(requests);
														}
													})));
						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByAccountHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> approveCancelLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByIndiaHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 3).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(4);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							AtomicInteger highestLevel = new AtomicInteger(leaveStatus.getApproverLevel());

							return leaveStatusRepository.save(leaveStatus)
									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {
													highestLevel.set(Math.max(highestLevel.get(),
															foundOutObject.getApproverLevel()));

													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(4);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}))
									.thenMany(Mono.fromCallable(() -> highestLevel.get())
											.flatMapMany(level -> leaveStatusRepository
													.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
													.doOnNext(a -> System.out.println(requests.getId() + " " + level))
													.collectList().flatMapMany(nextApproverStatusList -> {
														if (!nextApproverStatusList.isEmpty()) {
															return Flux.fromIterable(nextApproverStatusList)
																	.flatMap(nextApproverStatus -> {

																		nextApproverStatus.setStatusId(5);

																		return leaveStatusRepository
																				.save(nextApproverStatus);
																	})
																	.then(addEmployeeLeaveBalanceForCancelLeaveApproval(
																			requests.getLeaveId(), requests.getUserId(),
																			requests.getNoOfDays(), highestLevel.get()))
																	.then(Mono.just(requests));
														} else {
															return Mono.just(requests);
														}
													})));
						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByIndiaHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> approveCancelLeave(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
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

	    Mono<SystemConfig> approverLevelMono = systemConfigRepository.findByModuleNameAndConstantName("LEAVE",
	            "LEAVE_APPROVAL_LEVEL");

	    AtomicInteger highestLevel = new AtomicInteger(0);

	    return userResponseMono.zipWith(approverLevelMono).flatMapMany(tuple -> {
	        UserProfileVO userProfile = tuple.getT1();
	        SystemConfig approverLevel = tuple.getT2();

	        return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
	                .findByLeaveIdAndApproverId(requests.getId(), userProfile.getId()).flatMap(foundOutObject -> {
	                    if (foundOutObject != null) {
	                        highestLevel.set(Math.max(highestLevel.get(), foundOutObject.getApproverLevel()));
	                        System.out.println(highestLevel.get());
	                        return leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(),
	                                foundOutObject.getApproverLevel()).flatMap(nextLeaveStatus -> {

	                                    nextLeaveStatus.setStatusId(4);
	                                    nextLeaveStatus.setApproverComment(requests.getApproverComment());
	                                    nextLeaveStatus.setLastModifiedDate(LocalDateTime.now());
	                                    nextLeaveStatus.setLastModifiedBy(userProfile.getId());
	                                    return leaveStatusRepository.save(nextLeaveStatus)
	                                            .then(addEmployeeLeaveBalanceForCancelLeaveApproval(
	                                                    requests.getLeaveId(), requests.getUserId(),
	                                                    requests.getNoOfDays(), highestLevel.get()))
	                                            .thenReturn(requests);
	                                });
	                    } else {
	                        return Mono.empty();
	                    }
	                }).thenMany(Mono.fromCallable(() -> highestLevel.get()).flatMapMany(level -> {
	                    if (level != approverLevel.getConstantValue()) {
	                        return leaveStatusRepository.findByLeaveIdAndApproverLevel(requests.getId(), level + 1)
	                                .doOnNext(a -> System.out.println(requests.getId() + " " + level)).collectList()
	                                .flatMapMany(nextApproverStatusList -> {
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
	                                        requests.setFinal(false);
	                                        return Mono.just(requests);
	                                    }
	                                });
	                    } else {
	                        requests.setFinal(true);
	                        return Mono.just(requests);
	                    }
	                })).switchIfEmpty(Mono.defer(() -> {
	                    LOGGER.error("User not found for empcode: {}", empcode);
	                    return Mono.error(new RuntimeException("User not found"));
	                })))
	                .switchIfEmpty(Mono.defer(() -> {
	                    LOGGER.error("User not found for empcode: {}", empcode);
	                    return Mono.error(new RuntimeException("User not found"));
	                }));
	    }).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeave Completed"));
	}


	@Override
	public Flux<LeaveHistoryVO> approveCancelLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByHrHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs)
				.flatMap(requests -> userResponseMono.flatMapMany(userProfile -> leaveStatusRepository
						.findByLeaveIdAndApproverLevel(requests.getId(), 4).flatMap(leaveStatus -> {
							leaveStatus.setStatusId(4);
							leaveStatus.setApproverComment(requests.getApproverComment());
							leaveStatus.setLastModifiedDate(LocalDateTime.now());
							leaveStatus.setLastModifiedBy(userProfile.getId());

							AtomicInteger highestLevel = new AtomicInteger(leaveStatus.getApproverLevel());

							return leaveStatusRepository.save(leaveStatus)
									.thenMany(leaveStatusRepository
											.findByLeaveIdAndApproverId(requests.getId(), leaveStatus.getApproverId())
											.flatMap(foundOutObject -> {
												if (foundOutObject != null) {
													highestLevel.set(Math.max(highestLevel.get(),
															foundOutObject.getApproverLevel()));

													return leaveStatusRepository
															.findByLeaveIdAndApproverLevel(requests.getId(),
																	foundOutObject.getApproverLevel())
															.flatMap(nextLeaveStatus -> {
																nextLeaveStatus.setStatusId(4);
																nextLeaveStatus.setApproverComment(
																		requests.getApproverComment());
																nextLeaveStatus
																		.setLastModifiedDate(LocalDateTime.now());
																nextLeaveStatus.setLastModifiedBy(userProfile.getId());
																return leaveStatusRepository.save(nextLeaveStatus)
																		.thenReturn(requests);
															});

												} else {
													return Mono.empty();
												}
											}));

						}).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}))))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: approveCancelLeaveByHrHead Completed"));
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

	private Mono<Void> addEmployeeLeaveBalanceForCancelLeaveApproval(Integer leaveId, Integer userId, Integer noOfDays,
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
					return leaveBalanceRepository.save(leaveBalance).then();
				});
			} else {
				return Mono.empty();
			}
		});
	}

	@Override
	public Flux<LeaveHistoryVO> rejectCancelLeaveByManager(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByManager Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 1).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(7);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus)

								.then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByManager Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> rejectCancelLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByAccountHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 2).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(7);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus).then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				}))
				.doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByAccountHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> rejectCancelLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByIndiaHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 3).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(7);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus).then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByIndiaHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> rejectCancelLeave(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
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
							System.out.println(highestLevel.get());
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
	public Flux<LeaveHistoryVO> rejectCancelLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVOs, String empcode) {
		LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByHrHead Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return Flux.fromIterable(leaveHistoryVOs).flatMap(requests -> leaveStatusRepository
				.findByLeaveIdAndApproverLevel(requests.getId(), 4).flatMap(leaveStatus -> {
					leaveStatus.setStatusId(7);
					leaveStatus.setApproverComment(requests.getApproverComment());
					leaveStatus.setLastModifiedDate(LocalDateTime.now());
					return userResponseMono.flatMap(userProfile -> {
						leaveStatus.setLastModifiedBy(userProfile.getId());
						return leaveStatusRepository.save(leaveStatus).then(Mono.just(requests));
					}).switchIfEmpty(Mono.defer(() -> {
						LOGGER.error("User not found for empcode: {}", empcode);
						return Mono.error(new RuntimeException("User not found"));
					}));
				})).doOnComplete(() -> LOGGER.info("LeaveHistoryServiceImpl: rejectCancelLeaveByHrHead Completed"));
	}

	@Override
	public Flux<LeaveHistoryVO> getAllLeaveForApprover(String empcode) {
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
														LeaveHistoryVO leaveHistoryVO = commonMapper
																.mapLeaveHistoryFromBO(leaveHistory);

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
							.collectSortedList(Comparator.comparing(LeaveHistoryVO::getId).reversed())
							.flatMapMany(Flux::fromIterable);
				});
	}

	@Override
	public Flux<LeaveHistoryVO> getAllCancelLeaveForApprover(String empcode) {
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
														LeaveHistoryVO leaveHistoryVO = commonMapper
																.mapLeaveHistoryFromBO(leaveHistory);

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
							.collectSortedList(Comparator.comparing(LeaveHistoryVO::getId).reversed())
							.flatMapMany(Flux::fromIterable);
				});
	}

	@Override
	public Flux<LeaveHistoryVO> getAllLeaveForApproverWithPendingAndApprovedStatus(String empcode) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					UserProfileVO user = userResponse.getData();
					Flux<LeaveStatus> leaveStatusFlux = Flux.merge(
							leaveStatusRepository.findByApproverIdAndStatusId(user.getId(), 1),
							leaveStatusRepository.findByApproverIdAndStatusId(user.getId(), 2));
					return leaveStatusFlux
							.flatMap(leaveStatus -> leaveHistoryRepository.findById(leaveStatus.getLeaveId())
									.flatMap(leaveHistory -> statusMasterRepository.findById(leaveStatus.getStatusId())
											.flatMap(statusMaster -> leaveSubCategoryMasterRepository
													.findById(leaveHistory.getLeaveId()).flatMap(leaveSubCategory -> {
														LeaveHistoryVO leaveHistoryVO = commonMapper
																.mapLeaveHistoryFromBO(leaveHistory);
														leaveHistoryVO.setUsername(
																user.getFirstName() + " " + user.getLastName());
														leaveHistoryVO.setLeaveStatus(statusMaster.getStatusName());
														leaveHistoryVO.setLeaveSubCategory(
																leaveSubCategory.getLeaveSubCategory());
														return Mono.just(leaveHistoryVO);
													}))));
				});
	}
	@Override
	public Mono<LeaveResponse> getAllLeavesAndWfhOfUser(String empCode, DatesRangeVO datesRangeVO) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class)
				.flatMap(userResponse -> {
					UserProfileVO user = userResponse.getData();
					return processLeaveAndWorkFromHomeHistory(user, datesRangeVO);
				})
				.onErrorResume(throwable -> {
					// Log the error for debugging purposes
					LOGGER.error("Error getting user details by empCode: {}", empCode, throwable);
					return Mono.just(new LeaveResponse("Unknown", Collections.emptyMap()));
				});
	}

	private Mono<LeaveResponse> processLeaveAndWorkFromHomeHistory(UserProfileVO user, DatesRangeVO datesRangeVO) {
		Map<LocalDate, String> dateToLeaveMap = new ConcurrentHashMap<>();

		return leaveHistoryRepository.findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(
						user.getId(), datesRangeVO.getFromDate(), datesRangeVO.getToDate())
				.flatMap(leaveHistory -> processLeaveHistory(leaveHistory, dateToLeaveMap))
				.thenMany(workFromHomeHistoryRepository.findAllByUserId(user.getId()))
				.flatMap(workFromHome -> processWorkFromHomeHistory(workFromHome, dateToLeaveMap))
				.then(Mono.just(new LeaveResponse(user.getFirstName(), dateToLeaveMap)))
				.onErrorResume(throwable -> {
					LOGGER.error("Error processing leave and work from home history for user: {}", user.getId(), throwable);
					return Mono.just(new LeaveResponse(user.getFirstName(), Collections.emptyMap()));
				});
	}

	private Mono<Void> processLeaveHistory(LeaveHistory leaveHistory, Map<LocalDate, String> dateToLeaveMap) {
		return leaveSubCategoryMasterRepository.findById(leaveHistory.getLeaveId())
				.flatMap(leaveSubCategory -> {
					LeaveHistoryVO leaveHistoryVO = commonMapper.mapLeaveHistoryFromBO(leaveHistory);
					leaveHistoryVO.setLeaveSubCategory(leaveSubCategory.getLeaveSubCategory());

					return Flux.range(0, (int) ChronoUnit.DAYS.between(leaveHistory.getFromDate(), leaveHistory.getToDate()) + 1)
							.map(currentDay -> leaveHistory.getFromDate().plusDays(currentDay))
							.doOnNext(date -> dateToLeaveMap.put(date, leaveHistoryVO.getLeaveSubCategory()))
							.then();
				});
	}

	private Mono<Void> processWorkFromHomeHistory(WorkFromHomeHistory workFromHome, Map<LocalDate, String> dateToLeaveMap) {
		return Flux.range(0, (int) ChronoUnit.DAYS.between(workFromHome.getFromDate(), workFromHome.getToDate()) + 1)
				.map(currentDay -> workFromHome.getFromDate().plusDays(currentDay))
				.doOnNext(date -> dateToLeaveMap.put(date, "Work From Home"))
				.then();
	}


}
