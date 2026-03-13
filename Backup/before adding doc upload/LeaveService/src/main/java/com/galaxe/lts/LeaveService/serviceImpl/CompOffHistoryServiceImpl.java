package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.CompOffApprovalsVO;
import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.domain.CompOffStatusVO;
import com.galaxe.lts.LeaveService.domain.LeaveApprovalsVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveStatusVO;
import com.galaxe.lts.LeaveService.domain.UserCompOffVO;
import com.galaxe.lts.LeaveService.domain.UserLeaveVO;
import com.galaxe.lts.LeaveService.entity.CompOffHistory;
import com.galaxe.lts.LeaveService.entity.CompOffStatus;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;
import com.galaxe.lts.LeaveService.repository.CompOffHistoryRepository;
import com.galaxe.lts.LeaveService.repository.CompOffStatusRepository;
import com.galaxe.lts.LeaveService.repository.LeaveAllocationRepository;
import com.galaxe.lts.LeaveService.repository.LeaveBalanceRepository;
import com.galaxe.lts.LeaveService.repository.NegetiveLeaveConfigRepository;
import com.galaxe.lts.LeaveService.repository.StatusMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.responseModal.SystemConfigResponse;
import com.galaxe.lts.LeaveService.responseModal.SystemConfigVO;
import com.galaxe.lts.LeaveService.responseModal.UserProfileVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.CompOffHistoryService;
import com.galaxe.lts.LeaveService.service.LeaveHistoryService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class CompOffHistoryServiceImpl implements CompOffHistoryService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	CompOffHistoryRepository compOffHistoryRepository;

	@Autowired
	CompOffStatusRepository compOffStatusRepository;

	@Autowired
	StatusMasterRepository statusMasterRepository;

	@Autowired
	LeaveAllocationRepository leaveAllocationRepository;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<CompOffHistoryVO> applyCompOff(CompOffHistoryVO compOffHistoryVO, String empCode) {
		LOGGER.info("CompOffHistoryServiceImpl: applyCompOff Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(userResponse -> {
					UserProfileVO user = userResponse.getData();

					if (user != null) {
						List<Integer> satisfyingStatusIds = new ArrayList<>();

						return compOffHistoryRepository.findByUserId(user.getId())
								.filter(existingCompOff -> existingCompOff.getWorkedOn()
										.equals(compOffHistoryVO.getWorkedOn()))
								.flatMap(existingCompOff -> compOffStatusRepository
										.findByCompOffId(existingCompOff.getId())
										.filter(compOffStatus -> compOffStatus.getStatusId() != 8).collectList())
								.flatMap(filteredCompOffStatusList -> {
									CompOffStatus latestCompOffStatusStatusList = filteredCompOffStatusList.stream()
											.max(Comparator.comparing(CompOffStatus::getLastModifiedDate)).orElse(null);

									if (latestCompOffStatusStatusList != null
											&& (latestCompOffStatusStatusList.getStatusId() == 1
													|| latestCompOffStatusStatusList.getStatusId() == 2
													|| latestCompOffStatusStatusList.getStatusId() == 5
													|| latestCompOffStatusStatusList.getStatusId() == 7)) {
										satisfyingStatusIds.add(latestCompOffStatusStatusList.getId());
									}

									return Mono.just(satisfyingStatusIds);
								}).collectList().flatMap(collectedSatisfyingStatusIds -> {
									boolean allListsEmpty = collectedSatisfyingStatusIds.stream()
											.allMatch(List::isEmpty);

									if (allListsEmpty) {
										return processCompOff(compOffHistoryVO, user.getId())
												.switchIfEmpty(Mono.just(compOffHistoryVO));
									} else {

										compOffHistoryVO.setMessage("Comp Off with coinciding dates already exists");
										return Mono.just(compOffHistoryVO);
									}
								}).single().cast(CompOffHistoryVO.class);

					} else {
						compOffHistoryVO.setMessage("Invalid user or role information");
						return Mono.just(compOffHistoryVO)
								.doOnSuccess(result -> LOGGER.info("CompOffHistoryServiceImpl: applyCompOff Completed"))
								.doOnError(error -> LOGGER.error("Error in applyCompOff", error));
					}
				});
	}

	private Mono<CompOffHistoryVO> processCompOff(CompOffHistoryVO compOffHistoryVO, Integer userId) {
		LOGGER.info("CompOffHistoryServiceImpl: processCompOff Started");

		compOffHistoryVO.setUserId(userId);
		compOffHistoryVO.setMessage("Comp-Off applied sucessfully");
		CompOffHistory CompOffHistory = commonMapper.mapCompOffFromVO(compOffHistoryVO);
		CompOffHistory.setCreatedBy(userId);
		CompOffHistory.setCreatedDate(LocalDateTime.now());
		CompOffHistory.setLastModifiedBy(userId);
		CompOffHistory.setLastModifiedDate(LocalDateTime.now());
		return compOffHistoryRepository.save(CompOffHistory).flatMap(savedCompOff -> {
			Flux<CompOffStatus> CompOffStatusFlux = Flux.empty();

			if (compOffHistoryVO.getManagerId() != null) {
				CompOffStatusFlux = saveCompOffStatus(compOffHistoryVO.getManagerId(), 1, savedCompOff, userId);
			}

			if (compOffHistoryVO.getAccountHeadId() != null) {
				CompOffStatusFlux = CompOffStatusFlux
						.concatWith(saveCompOffStatus(compOffHistoryVO.getAccountHeadId(), 2, savedCompOff, userId));
			}

			if (compOffHistoryVO.getIndiaHeadId() != null) {
				CompOffStatusFlux = CompOffStatusFlux
						.concatWith(saveCompOffStatus(compOffHistoryVO.getIndiaHeadId(), 3, savedCompOff, userId));
			}

			if (compOffHistoryVO.getHrHeadId() != null) {
				CompOffStatusFlux = CompOffStatusFlux
						.concatWith(saveCompOffStatus(compOffHistoryVO.getHrHeadId(), 4, savedCompOff, userId));
			}

			return CompOffStatusFlux.then(Mono.just(compOffHistoryVO))
					.doOnSuccess(result -> LOGGER.info("CompOffHistoryServiceImpl: processCompOff Completed"))
					.doOnError(error -> LOGGER.error("Error in processCompOff", error));
		});
	}

	private Flux<CompOffStatus> saveCompOffStatus(List<Integer> approverIds, int approverLevel,
			CompOffHistory savedCompOff, Integer userId) {
		LOGGER.info("CompOffHistoryServiceImpl: saveCompOffStatus Started");

		return Flux.fromIterable(approverIds).concatMap(approverId -> {
			CompOffStatus compOffStatus = new CompOffStatus();
			compOffStatus.setCompOffId(savedCompOff.getId());
			compOffStatus.setApproverLevel(approverLevel);
			compOffStatus.setApproverId(approverId);
			compOffStatus.setStatusId(approverLevel == 1 ? 1 : 8);
			compOffStatus.setCreatedBy(userId);
			compOffStatus.setCreatedDate(LocalDateTime.now());
			compOffStatus.setLastModifiedBy(userId);
			compOffStatus.setLastModifiedDate(LocalDateTime.now());

			return compOffStatusRepository.save(compOffStatus)
					.doOnSuccess(result -> LOGGER.info("CompOffHistoryServiceImpl: saveCompOffStatus Completed"))
					.doOnError(error -> LOGGER.error("Error in saveCompOffStatus", error));
		});
	}

	@Override
	public Flux<UserCompOffVO> getAllCompOffOfUser(String empcode) {
		LOGGER.info("CompOffHistoryServiceImpl: getAllCompOffOfUser Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return compOffHistoryRepository.findByUserId(user.getId()).flatMap(compOffHistory -> {
							return getCompOffHistoryVO(compOffHistory);
						}).collectSortedList(Comparator.comparing(UserCompOffVO::getId)).flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(UserCompOffVO::getId).reversed())
								.doOnComplete(
										() -> LOGGER.info("CompOffHistoryServiceImpl: getAllCompOffOfUser Completed"))
								.doOnError(error -> LOGGER.error("Error in getAllCompOffOfUser", error));
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> {
					return Flux.empty();
				});
	}

	private Mono<UserCompOffVO> getCompOffHistoryVO(CompOffHistory compOffHistory) {
		LOGGER.info("CompOffHistoryServiceImpl: getCompOffHistoryVO Started");

		return compOffStatusRepository.findByCompOffId(compOffHistory.getId())
				.filter(compOffStatus -> compOffStatus.getStatusId() != 8).collectList()
				.flatMap(filteredCompOffStatusList -> {
					if (!filteredCompOffStatusList.isEmpty()) {
						CompOffStatus latestCompOffStatus = filteredCompOffStatusList.stream()
								.max(Comparator.comparing(CompOffStatus::getLastModifiedDate)).orElse(null);

						return statusMasterRepository.findById(latestCompOffStatus.getStatusId())
								.flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
								.defaultIfEmpty("").map(compOffStatus -> {
									UserCompOffVO originalCompOffHistory = commonMapper
											.mapCompOffFromBO(compOffHistory);

									originalCompOffHistory
											.setRegisteredOn(compOffHistory.getCreatedDate().toLocalDate());
									originalCompOffHistory.setCompOffStatus(compOffStatus);

									return originalCompOffHistory;
								});

					} else {
						return Mono.justOrEmpty(new UserCompOffVO());
					}
				}).doOnSuccess(compOffVO -> LOGGER.info("CompOffHistoryServiceImpl: getCompOffHistoryVO Completed"))
				.doOnError(error -> LOGGER.error("Error in getCompOffHistoryVO", error));

	}

	@Override
	public Flux<CompOffApprovalsVO> getAllCompOffForApprover(String empCode) {
		LOGGER.info("CompOffHistoryServiceImpl: getAllCompOffForApprover Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					if (userResponse != null && userResponse.getData() != null) {
						UserProfileVO user = userResponse.getData();
						Flux<CompOffStatus> compOffStatusFlux = compOffStatusRepository
								.findByApproverIdAndStatusId(user.getId(), 1);

						return compOffStatusFlux.flatMap(compOffStatus -> compOffHistoryRepository
								.findById(compOffStatus.getCompOffId())
								.flatMap(compOffHistory -> statusMasterRepository.findById(compOffStatus.getStatusId())
										.flatMap(statusMaster -> webClientBuilder.build().get()
												.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/"
														+ compOffHistory.getUserId())
												.retrieve().bodyToMono(UserResponse.class)
												.flatMap(userProfileResponse -> {
													if (userProfileResponse != null
															&& userProfileResponse.getData() != null) {
														UserProfileVO userProfile = userProfileResponse.getData();
														CompOffApprovalsVO compOffApprovalsVO = commonMapper
																.mapCompOffApprovalsFromBO(compOffHistory);
														compOffApprovalsVO.setUsername(userProfile.getFirstName() + " "
																+ userProfile.getLastName());
														compOffApprovalsVO
																.setCompOffStatus(statusMaster.getStatusName());
														compOffApprovalsVO
														.setRegisteredOn(compOffHistory.getCreatedDate().toLocalDate());

														return Mono.just(compOffApprovalsVO);
													} else {
														return Mono.empty();
													}
												}))))
								.collectSortedList(Comparator.comparing(CompOffApprovalsVO::getId).reversed())
								.flatMapMany(Flux::fromIterable)
								.doOnComplete(() -> LOGGER
										.info("CompOffHistoryServiceImpl: getAllCompOffForApprover Completed"))
								.doOnError(error -> LOGGER.error("Error in getAllCompOffForApprover", error));
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> Flux.empty());
	}

	@Override
	public Flux<CompOffApprovalsVO> approveCompOff(List<CompOffApprovalsVO> compOffApprovalsVOs, String empcode,
			String role) {
		LOGGER.info("CompOffHistoryServiceImpl: approveCompOff Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		Mono<SystemConfigVO> systemConfigResponseMono = webClientBuilder.build().get()
				.uri(Constants.SYSTEM_CONFIG_SERVICE_URL
						+ "common/get-system-config-by-moduleName-constantName/LEAVE/LEAVE_APPROVAL_LEVEL")
				.retrieve().bodyToMono(SystemConfigResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		return userResponseMono.zipWith(systemConfigResponseMono).flatMapMany(tuple -> {
			UserProfileVO userProfile = tuple.getT1();
			SystemConfigVO approverLevel = tuple.getT2();
			AtomicInteger highestLevel = new AtomicInteger(0);

			if (userProfile == null || approverLevel == null) {
				return Flux.empty();
			}

			return Flux.fromIterable(compOffApprovalsVOs).flatMap(requests -> {
				return compOffStatusRepository.findByCompOffIdAndApproverId(requests.getId(), userProfile.getId())
						.flatMap(foundOutObject -> {
							if (foundOutObject != null) {
								highestLevel.set(Math.max(highestLevel.get(), foundOutObject.getApproverLevel()));
								return compOffStatusRepository.findByCompOffIdAndApproverLevel(requests.getId(),
										foundOutObject.getApproverLevel()).flatMap(nextCompOffStatus -> {
											nextCompOffStatus.setStatusId(2);
											nextCompOffStatus.setApproverComment(requests.getApproverComment());
											nextCompOffStatus.setLastModifiedDate(LocalDateTime.now());
											nextCompOffStatus.setLastModifiedBy(userProfile.getId());
											return compOffStatusRepository.save(nextCompOffStatus).thenReturn(requests);
										});
							} else {
								return Mono.empty();
							}
						}).thenMany(Mono.fromCallable(() -> highestLevel.get()).flatMapMany(level -> {
							if (level != approverLevel.getConstantValue()) {
								return compOffStatusRepository
										.findByCompOffIdAndApproverLevel(requests.getId(), level + 1).collectList()
										.flatMapMany(nextApproverStatusList -> {
											if (!nextApproverStatusList.isEmpty()) {
												return Flux.fromIterable(nextApproverStatusList)
														.flatMap(nextApproverStatus -> {
															if (nextApproverStatus.getStatusId() == 8) {
																nextApproverStatus.setStatusId(1);
																nextApproverStatus
																		.setLastModifiedDate(LocalDateTime.now());
															}
															return compOffStatusRepository.save(nextApproverStatus);
														}).then(Mono.just(requests));
											} else {
												return Mono.just(requests);
											}
										});
							} else {
								return leaveAllocationRepository.findByUserIdAndLeaveId(requests.getUserId(), 9)
										.flatMap(leaveAllocation -> {
											Integer newBalance = leaveAllocation.getNoOfLeaveInDays() + 1;
											leaveAllocation.setNoOfLeaveInDays(newBalance);
											return leaveAllocationRepository.save(leaveAllocation);
										}).then(leaveBalanceRepository.findByLeaveIdAndUserId(9, requests.getUserId())
												.flatMap(leaveBalance -> {
													Integer newBalance = leaveBalance.getBalanceLeave() + 1;
													leaveBalance.setBalanceLeave(newBalance);
													return leaveBalanceRepository.save(leaveBalance);
												}))
										.then(Mono.just(requests));
							}
						})).switchIfEmpty(Mono.defer(() -> {
							LOGGER.error("User not found for empcode: {}", empcode);
							return Mono.error(new RuntimeException("User not found"));
						}));
			}).switchIfEmpty(Mono.defer(() -> {
				LOGGER.error("User not found for empcode: {}", empcode);
				return Mono.error(new RuntimeException("User not found"));
			}));
		}).doOnComplete(() -> LOGGER.info("CompOffHistoryServiceImpl: approveCompOff Completed"));
	}

	@Override
	public Flux<CompOffApprovalsVO> rejectCompOff(List<CompOffApprovalsVO> compOffApprovalsVOs, String empcode,
			String role) {
		LOGGER.info("CompOffHistoryServiceImpl: rejectCompOff Started");

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});

		AtomicInteger highestLevel = new AtomicInteger(0);

		return userResponseMono.flatMapMany(userProfile -> {
			return Flux.fromIterable(compOffApprovalsVOs).flatMap(request -> {
				return compOffStatusRepository.findByCompOffIdAndApproverId(request.getId(), userProfile.getId())
						.flatMap(foundLeaveStatus -> {
							highestLevel.set(Math.max(highestLevel.get(), foundLeaveStatus.getApproverLevel()));
							if (foundLeaveStatus.getStatusId() == 1 || foundLeaveStatus.getStatusId() == 8) {
								return compOffStatusRepository.findByCompOffIdAndApproverLevel(request.getId(),
										foundLeaveStatus.getApproverLevel()).flatMap(nextCompOffStatus -> {
											nextCompOffStatus.setStatusId(3);
											nextCompOffStatus.setApproverComment(request.getApproverComment());
											nextCompOffStatus.setLastModifiedDate(LocalDateTime.now());
											nextCompOffStatus.setLastModifiedBy(userProfile.getId());
											return compOffStatusRepository.save(nextCompOffStatus).thenReturn(request);
										});
							} else {
								return Mono.empty();
							}
						}).switchIfEmpty(Mono.error(new RuntimeException("Comp Off status not found")));
			});
		}).doOnComplete(() -> LOGGER.info("CompOffHistoryServiceImpl: rejectCompOff Completed"));
	}

	@Override
	public Flux<CompOffStatusVO> getAllCompOffStatusBasedOnCompOffId(Integer id) {
		LOGGER.info("CompOffHistoryServiceImpl: getAllCompOffStatusBasedOnCompOffId Started");
		
		Flux<CompOffStatus> compOffStatusFlux = compOffStatusRepository.findByCompOffId(id);

		return compOffStatusFlux.flatMap(compOffStatus -> statusMasterRepository.findById(compOffStatus.getStatusId())
				.flatMap(statusMaster -> webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/" + compOffStatus.getApproverId())
						.retrieve().bodyToMono(UserResponse.class).flatMap(this::getApproverUserProfile)
						.map(approver -> {
							CompOffStatusVO compOffStatusVO = commonMapper.mapCompOffStatusFromBO(compOffStatus);
							if (!(compOffStatusVO.getStatusId() == 1 || compOffStatusVO.getStatusId() == 5
									|| compOffStatusVO.getStatusId() == 8)) {
								compOffStatusVO.setModifiedDate(compOffStatus.getLastModifiedDate().toLocalDate());
							}
							compOffStatusVO.setStatus(statusMaster.getStatusName());
							compOffStatusVO.setApproverName(approver.getFirstName() + " " + approver.getLastName());
							return compOffStatusVO;
						}))
				  .doFinally(signalType -> {
		                LOGGER.info("CompOffHistoryServiceImpl: getAllCompOffStatusBasedOnCompOffId Completed");
		            }))
				.sort(Comparator.comparing(CompOffStatusVO::getId));

	}

	private Mono<UserProfileVO> getApproverUserProfile(UserResponse approverResponse) {
		UserProfileVO approver = approverResponse.getData();
		return Mono.justOrEmpty(approver);
	}

	@Override
	public Flux<UserCompOffVO> filterCompOffOfUser(UserCompOffVO userCompOffVO, String empcode) {
			LOGGER.info("CompOffHistoryServiceImpl : filterLeaveOfUser() started");

			return webClientBuilder.build().get()
					.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
					.bodyToMono(UserResponse.class).flatMapMany(response -> {
						if (response != null && response.getData() != null) {
							UserProfileVO user = response.getData();

							Flux<CompOffHistory> compOffHistoryFlux;

							if(userCompOffVO.getFromDate() == null) {
								compOffHistoryFlux = compOffHistoryRepository
										.findByUserIdAndWorkedOnLessThanEqual(user.getId(),
												userCompOffVO.getToDate());
							}
							else if(userCompOffVO.getToDate()==null) {
								compOffHistoryFlux = compOffHistoryRepository
										.findByUserIdAndWorkedOnGreaterThanEqual(user.getId(),
												userCompOffVO.getFromDate());
							}
							else {
								compOffHistoryFlux = compOffHistoryRepository
										.findByUserIdAndWorkedOnGreaterThanEqualAndWorkedOnLessThanEqual(user.getId(),
												userCompOffVO.getFromDate(),
												userCompOffVO.getToDate()
														);
							}

							return compOffHistoryFlux.flatMap(compOffHistory -> {
								return getCompOffHistoryVO(compOffHistory);
							}).sort(Comparator.comparing(UserCompOffVO::getId).reversed())
						    .doFinally(signalType -> {
                                LOGGER.info("CompOffHistoryServiceImpl: filterCompOffOfUser() Completed");
                            });
						} else {
							return Flux.empty();
						}
					});
	}

	
}
