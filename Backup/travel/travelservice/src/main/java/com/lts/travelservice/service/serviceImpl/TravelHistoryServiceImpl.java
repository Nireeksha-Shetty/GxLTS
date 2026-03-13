package com.lts.travelservice.service.serviceImpl;

import com.lts.travelservice.common.utils.Constants;
import com.lts.travelservice.domain.TravelHistoryVO;
import com.lts.travelservice.domain.TravelModeVO;
import com.lts.travelservice.domain.TravelLocationVO;
import com.lts.travelservice.domain.TravelStatusVO;
import com.lts.travelservice.entity.TravelHistory;
import com.lts.travelservice.entity.TravelStatus;
import com.lts.travelservice.mapper.CommonMapper;
import com.lts.travelservice.repository.*;
import com.lts.travelservice.responseModal.*;
import com.lts.travelservice.service.TravelHistoryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.core.io.buffer.DataBufferFactory;
import org.springframework.core.io.buffer.DataBufferUtils;
import org.springframework.core.io.buffer.DefaultDataBufferFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class TravelHistoryServiceImpl implements TravelHistoryService {
	private final static Logger LOGGER = LoggerFactory.getLogger(TravelHistoryServiceImpl.class);
	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	private TravelHistoryRepository travelHistoryRepository;

	@Autowired
	private TravelStatusRepository travelStatusRepository;

	@Autowired
	private StatusMasterRepository statusMasterRepository;

	@Autowired
	private TravelLocationRepository travelLocationRepository;

	@Autowired
	private TravelModeRepository travelModeRepository;

	@Autowired
	private CommonMapper commonMapper;

	@Override
	public Mono<TravelHistoryVO> addTravelRequest(TravelHistoryVO travelHistoryVO) {
		LOGGER.info(
				"TravelHistoryServiceImpl: addTravelRequest() Started" + "empCode = " + travelHistoryVO.getEmpCode());

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + travelHistoryVO.getEmpCode())
				.retrieve().bodyToMono(UserResponse.class).map(UserResponse::getData).flatMap(user1 -> {
					List<Integer> satisfyingStatusIds = new ArrayList<>();
					return travelHistoryRepository.findByUserId(user1.getId())
							.filter(existingTravelRequest -> !(existingTravelRequest.getToDate()
									.isBefore(travelHistoryVO.getFromDate())
									|| existingTravelRequest.getFromDate().isAfter(travelHistoryVO.getToDate())))
							.flatMap(existingTravelRequest2 -> travelStatusRepository
									.findByTravelId(existingTravelRequest2.getId())
									.filter(travelStatus -> travelStatus.getStatusId() != 8).collectList())
							.flatMap(filteredTravelStatusList -> {
								List<TravelStatus> latestTravelStatusList = filteredTravelStatusList.stream()
										.max(Comparator.comparing(TravelStatus::getLastModifiedDate))
										.map(Collections::singletonList).orElseGet(Collections::emptyList);

								if (!latestTravelStatusList.isEmpty()
										&& (latestTravelStatusList.get(0).getStatusId() == 1
												|| latestTravelStatusList.get(0).getStatusId() == 2
												|| latestTravelStatusList.get(0).getStatusId() == 5
												|| latestTravelStatusList.get(0).getStatusId() == 7)) {
									satisfyingStatusIds.add(latestTravelStatusList.get(0).getId());
								}

								return Mono.just(satisfyingStatusIds);
							}).collectList().flatMap(collectedSatisfyingStatusIds -> {
								boolean allListsEmpty = collectedSatisfyingStatusIds.stream().allMatch(List::isEmpty);

								if (allListsEmpty) {
									return saveNewTravelRequest(travelHistoryVO, user1)
											.switchIfEmpty(Mono.just(travelHistoryVO));
								} else {
									System.out.println("Satisfying Status IDs: " + collectedSatisfyingStatusIds);

									travelHistoryVO.setMessage("Travel request with coinciding dates already exists");
									return Mono.just(travelHistoryVO);
								}
							}).single().cast(TravelHistoryVO.class);
				});
	}

	@Override
	public Flux<TravelModeVO> getAllTravelModes() {
		LOGGER.info("TravelHistoryServiceImpl : getAllTravelMode Started");
		return travelModeRepository.findAll().map(travelMode -> commonMapper.mapFromTravelModeBO(travelMode));
	}

	@Override
	public Flux<TravelLocationVO> getAllTravelLocations() {
		LOGGER.info("TravelHistoryServiceImpl: getAllTravelReason() Started");
		return travelLocationRepository.findAll().map(travelReason -> commonMapper.mapFromTravelReasonBO(travelReason));
	}

	@Override
	public Flux<UserTravelHistoryReponse> cancelTravelRequest(List<TravelHistoryVO> travelHistoryVOList,
			String empCode) {

		Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						return Mono.just(response.getData());
					} else {
						return Mono.empty();
					}
				});
		return Flux.fromIterable(travelHistoryVOList)
				.flatMap(travelVO -> travelHistoryRepository.findById(travelVO.getId())
						.flatMapMany(travelRequest -> travelStatusRepository.findByTravelId(travelRequest.getId())
								.flatMap(travelStatus -> {
									if (travelStatus.getApproverLevel() == 1) {
										travelStatus.setStatusId(5);
									} else {
										travelStatus.setStatusId(8);
									}
									return userResponseMono.flatMap(userProfile -> {
										travelStatus.setLastModifiedDate(LocalDateTime.now());
										travelStatus.setLastModifiedBy(userProfile.getId());
										travelStatus.setUserComment(travelVO.getUserComment());
										return travelStatusRepository.save(travelStatus)
												.flatMap(updatedTravelStatus -> {
													TravelHistoryVO updatedTravelVO = commonMapper
															.mapTravelHistoryFromBO(travelRequest);
													updatedTravelVO.setMessage("Travel request canceled successfully");
													UserTravelHistoryReponse finalUserTravelHistoryReponse = commonMapper
															.mapTravelHistoryUserResponseFromBO(updatedTravelVO);
													finalUserTravelHistoryReponse
															.setUserId(updatedTravelVO.getUserId());
													finalUserTravelHistoryReponse.setFinalApproverLevel(
															updatedTravelStatus.getApproverLevel());
													finalUserTravelHistoryReponse
															.setAppliedDate(updatedTravelVO.getAppliedDate());
													return Mono.just(finalUserTravelHistoryReponse);
												});
									}).switchIfEmpty(Mono.defer(() -> {
										LOGGER.error("User not found for empcode: {}", empCode);
										return Mono.error(new RuntimeException("User not found"));
									}));
								}).switchIfEmpty(Mono.defer(() -> {
									UserTravelHistoryReponse statusOfTravel = new UserTravelHistoryReponse();
									statusOfTravel.setMessage("Travel status not found");
									return Mono.just(statusOfTravel);
								})))
						.switchIfEmpty(Mono.defer(() -> {
							UserTravelHistoryReponse travelVOs = new UserTravelHistoryReponse();
							travelVOs.setMessage("Travel Request not found");
							return Mono.just(travelVOs);
						})));
	}

	@Override
	public Flux<UserTravelHistoryReponse> getAllTravelRequestsOfUser(String empCode) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return travelHistoryRepository.findByUserId(user.getId()).flatMap(travelHistory -> {
							return getTravelHistoryVO(travelHistory);
						}).collectSortedList(Comparator.comparing(UserTravelHistoryReponse::getId))
								.flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(UserTravelHistoryReponse::getId).reversed());
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> {
					return Flux.empty();
				});
	}

	@Override
	public Flux<UserTravelHistoryReponse> getAlTravelRequestOfUserWithApproverDetails(String empCode) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return travelHistoryRepository.findByUserId(user.getId()).flatMap(travelHistory -> {
							Flux<TravelStatusVO> leaveStatusFlux = getTravelStatusFlux(travelHistory);
							return getTravelHistoryVo(travelHistory, leaveStatusFlux);
						}).collectSortedList(Comparator.comparing(UserTravelHistoryReponse::getId))
								.flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(UserTravelHistoryReponse::getId).reversed());
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> {
					return Flux.empty();
				});
	}

	private Flux<TravelStatusVO> getTravelStatusFlux(TravelHistory travelHistory) {
		Flux<TravelStatus> travelStatusFlux = travelStatusRepository.findByTravelId(travelHistory.getId());

		return travelStatusFlux.flatMap(travelStatus -> statusMasterRepository.findById(travelStatus.getStatusId())
				.flatMap(statusMaster -> webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/" + travelStatus.getApproverId())
						.retrieve().bodyToMono(UserResponse.class).flatMap(this::getApproverUserProfile)
						.map(approver -> {
							TravelStatusVO travelStatusVO = commonMapper.mapTravelStatusFromBO(travelStatus);
							if (!(travelStatusVO.getStatusId() == 1 || travelStatusVO.getStatusId() == 5
									|| travelStatusVO.getStatusId() == 8)) {
								travelStatusVO.setModifiedDate(travelStatus.getLastModifiedDate().toLocalDate());
							}
							travelStatusVO.setStatus(statusMaster.getStatusName());
							travelStatusVO.setApproverName(approver.getFirstName() + " " + approver.getLastName());
							return travelStatusVO;
						})))
				.sort(Comparator.comparing(TravelStatusVO::getId));
	}

	private Mono<UserProfileVO> getApproverUserProfile(UserResponse approverResponse) {
		UserProfileVO approver = approverResponse.getData();
		return Mono.justOrEmpty(approver);
	}

	private Mono<UserTravelHistoryReponse> getTravelHistoryVo(TravelHistory travelHistory,
			Flux<TravelStatusVO> leaveStatusFlux) {
		return travelStatusRepository.findByTravelId(travelHistory.getId())
				.filter(travelStatus -> travelStatus.getStatusId() != 8).collectList()
				.flatMap(filteredTravelStatusList -> {
					if (!filteredTravelStatusList.isEmpty()) {
						TravelStatus latestTravelStatus = filteredTravelStatusList.stream()
								.max(Comparator.comparing(TravelStatus::getLastModifiedDate)).orElse(null);

						return statusMasterRepository.findById(latestTravelStatus.getStatusId())
								.flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
								.defaultIfEmpty("").map(travelStatus -> {
									TravelHistoryVO originalTravelHistory = commonMapper
											.mapTravelHistoryFromBO(travelHistory);
									originalTravelHistory.setAppliedDate(travelHistory.getCreatedDate().toLocalDate());
									originalTravelHistory.setTravelStatus(travelStatus);

									return originalTravelHistory;
								}).flatMap(originalTravelHistory -> {
									if (originalTravelHistory.getTravelDestinationId() != 4) {
										return travelLocationRepository
												.findById(originalTravelHistory.getTravelDestinationId()).map(value -> {
													originalTravelHistory.setTravelDestinationDesc(
															value.getTravelLocationDescription());
													return originalTravelHistory;
												});
									} else {
										return Mono.just(originalTravelHistory);
									}
								}).flatMap(originalTravelHistory -> {
									if (originalTravelHistory.getTravelOriginId() != 4) {
										return travelLocationRepository
												.findById(originalTravelHistory.getTravelOriginId()).map(value -> {
													originalTravelHistory
															.setTravelOriginDesc(value.getTravelLocationDescription());
													return originalTravelHistory;
												});
									} else {
										return Mono.just(originalTravelHistory);
									}
								}).flatMap(originalTravelHistory -> {
									if (originalTravelHistory.getTravelModeId() != 4) {
										return travelModeRepository.findById(originalTravelHistory.getTravelModeId())
												.map(value -> {
													originalTravelHistory.setTravelModeDesc(value.getTravelMode());
													return originalTravelHistory;
												});
									} else {
										return Mono.just(originalTravelHistory);
									}
								}).map(updatedTravelHistory -> setUserTravelHistoryResponse(updatedTravelHistory,
										latestTravelStatus, travelHistory));

					} else {
						return Mono.justOrEmpty(new UserTravelHistoryReponse());
					}
				});

	}

	private Mono<UserTravelHistoryReponse> getTravelHistoryVO(TravelHistory travelHistory) {

		return travelStatusRepository.findByTravelId(travelHistory.getId())
				.filter(travelStatuslist -> travelStatuslist.getStatusId() != 8).collectList()
				.flatMap(filteredTravelStatusList -> {
					if (!filteredTravelStatusList.isEmpty()) {
						TravelStatus latestTravelStatus = filteredTravelStatusList.stream()
								.max(Comparator.comparing(TravelStatus::getLastModifiedDate)).orElse(null);

						return statusMasterRepository.findById(latestTravelStatus.getStatusId())
								.flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
								.defaultIfEmpty("").map(travelStatus -> {
									TravelHistoryVO originalTravelHistory = commonMapper
											.mapTravelHistoryFromBO(travelHistory);
									originalTravelHistory.setAppliedDate(travelHistory.getCreatedDate().toLocalDate());
									originalTravelHistory.setTravelStatus(travelStatus);
									originalTravelHistory.setTravelModeDesc(travelHistory.getTravelModeDesc());
									originalTravelHistory.setTravelReasonDesc(travelHistory.getTravelReasonDesc());
									originalTravelHistory.setUserComment(latestTravelStatus.getUserComment());

									return originalTravelHistory;
								})
//                                        .flatMap(originalTravelHistory -> {
//                                            if (originalTravelHistory.getTravelDestinationId() != 4) {
//                                                return travelLocationRepository.findById(originalTravelHistory.getTravelDestinationId())
//                                                        .map(value -> {
//                                                            originalTravelHistory.setTravelDestinationDesc(value.getTravelLocationDescription());
//                                                            return originalTravelHistory;
//                                                        });
//                                            } else {
//                                                return Mono.just(originalTravelHistory);
//                                            }
//                                        }).flatMap(originalTravelHistory -> {
//                                            if (originalTravelHistory.getTravelOriginId() != 4) {
//                                                return travelLocationRepository.findById(originalTravelHistory.getTravelOriginId())
//                                                        .map(value -> {
//                                                            originalTravelHistory.setTravelOriginDesc(value.getTravelLocationDescription());
//                                                            return originalTravelHistory;
//                                                        });
//                                            } else {
//                                                return Mono.just(originalTravelHistory);
//                                            }
//                                        })
								.flatMap(originalTravelHistory -> {
									if (originalTravelHistory.getTravelModeId() != 4) {
										return travelModeRepository.findById(originalTravelHistory.getTravelModeId())
												.map(value -> {
													originalTravelHistory.setTravelModeDesc(value.getTravelMode());
													return originalTravelHistory;
												});
									} else {
										return Mono.just(originalTravelHistory);
									}
								}).map(updatedTravelHistory -> setUserTravelHistoryResponse(updatedTravelHistory,
										latestTravelStatus, travelHistory));

					} else {
						return Mono.justOrEmpty(new UserTravelHistoryReponse());
					}
				});
	}

	private Mono<TravelHistoryVO> saveNewTravelRequest(TravelHistoryVO travelHistoryVO, UserProfileVO user1) {
		System.out.println("llll");
		String empLocation = user1.getLocation();
		long noOfWorkingDays = calculateNoOfDays(travelHistoryVO.getFromDate(), travelHistoryVO.getToDate());
		travelHistoryVO.setUserId(user1.getId());
		travelHistoryVO.setMessage("Travel request added successfully");
		travelHistoryVO.setNoOfDays((int) noOfWorkingDays);
		TravelHistory travelHistory = commonMapper.mapTravelHistoryFromVO(travelHistoryVO);
		travelHistory.setCreatedBy(user1.getId());
		travelHistory.setCreatedDate(LocalDateTime.now());
		travelHistory.setLastModifiedBy(user1.getId());
		travelHistory.setLastModifiedDate(LocalDateTime.now());
		travelHistory.setFileData(travelHistoryVO.getFileData());
		return travelHistoryRepository.save(travelHistory).flatMap(savedLeave -> {
			travelHistoryVO.setId(savedLeave.getId());
			Flux<TravelStatus> travelStatusFlux = Flux.empty();
			Flux<TravelStatus> financeStatusFlux = Flux.empty();

			if (travelHistoryVO.getManagerId() != null) {
				travelStatusFlux = saveTravelStatusForApprovers(travelHistoryVO.getManagerId(), 1, savedLeave,
						user1.getId());
				financeStatusFlux = saveFinanceApprover(travelHistoryVO.getManagerId(), 1, savedLeave,
						user1.getId());
			}

			if (travelHistoryVO.getAccountHeadId() != null) {
				travelStatusFlux = travelStatusFlux.concatWith(
						saveTravelStatusForApprovers(travelHistoryVO.getAccountHeadId(), 2, savedLeave, user1.getId()));
				financeStatusFlux = saveFinanceApprover(travelHistoryVO.getManagerId(), 1, savedLeave,
						user1.getId());
			}

			if (travelHistoryVO.getIndiaHeadId() != null) {
				travelStatusFlux = travelStatusFlux.concatWith(
						saveTravelStatusForApprovers(travelHistoryVO.getIndiaHeadId(), 3, savedLeave, user1.getId()));
				financeStatusFlux = saveFinanceApprover(travelHistoryVO.getManagerId(), 1, savedLeave,
						user1.getId());
			}

			if (travelHistoryVO.getHrHeadId() != null) {
				travelStatusFlux = travelStatusFlux.concatWith(
						saveTravelStatusForApprovers(travelHistoryVO.getHrHeadId(), 4, savedLeave, user1.getId()));
				financeStatusFlux = saveFinanceApprover(travelHistoryVO.getManagerId(), 1, savedLeave,
						user1.getId());
			}

			  return Flux.zip(travelStatusFlux.collectList(), financeStatusFlux.collectList())
			            .then(Mono.just(travelHistoryVO));
			  });
	}

	private long calculateNoOfDays(LocalDate fromDate, LocalDate toDate) {
		long noOfDays = 0;
		LocalDate currentDate = fromDate;
		while (!currentDate.isAfter(toDate)) {
			// if (currentDate.getDayOfWeek() != DayOfWeek.SATURDAY &&
			// currentDate.getDayOfWeek() != DayOfWeek.SUNDAY) {
			noOfDays++;
			// }
			currentDate = currentDate.plusDays(1);
		}
		return noOfDays;
	}

	private Flux<TravelStatus> saveTravelStatusForApprovers(List<Integer> approverIds, int approverLevel,
			TravelHistory savedTravelHistory, Integer userId) {
		System.out.println(approverLevel);

		return Flux.fromIterable(approverIds).concatMap(approverId -> {
			TravelStatus travelStatus = new TravelStatus();
			travelStatus.setTravelId(savedTravelHistory.getId());
			travelStatus.setApproverLevel(approverLevel);
			travelStatus.setApproverId(approverId);
			travelStatus.setStatusId(approverLevel == 1 ? 1 : 8);
			travelStatus.setCreatedBy(userId);
			travelStatus.setCreatedDate(LocalDateTime.now());
			travelStatus.setLastModifiedBy(userId);
			travelStatus.setLastModifiedDate(LocalDateTime.now());
			System.out.println(travelStatus);

			return travelStatusRepository.save(travelStatus);
		});
	}

	private Flux<TravelStatus> saveFinanceApprover(List<Integer> approverIds, int approverLevel,
	        TravelHistory savedTravelHistory, Integer userId) {
	    Mono<SystemConfigDto> systemConfigResponseMono = webClientBuilder.build().get()
	            .uri(Constants.SYSTEM_CONFIG_SERVICE_URL
	                    + "common/get-system-config-by-moduleName-constantName/LEAVE/LEAVE_APPROVAL_LEVEL")
	            .retrieve().bodyToMono(SystemConfigResponse.class)
	            .flatMap(response -> {
	                if (response != null && response.getData() != null) {
	                    return Mono.just(response.getData());
	                } else {
	                    return Mono.empty();
	                }
	            });

	    return systemConfigResponseMono.flatMapMany(config -> {
	        if (config != null && config.getConstantValue() == approverLevel) {
	            return Flux.fromIterable(approverIds).concatMap(approverId -> {
	                TravelStatus nextTravelStatus = new TravelStatus();
	                nextTravelStatus.setTravelId(savedTravelHistory.getId());
	                nextTravelStatus.setApproverLevel(approverLevel + 1);
	                nextTravelStatus.setApproverId(approverId);
	                nextTravelStatus.setStatusId((approverLevel + 1) == 1 ? 1 : 8);
	                nextTravelStatus.setCreatedBy(userId);
	                nextTravelStatus.setCreatedDate(LocalDateTime.now());
	                nextTravelStatus.setLastModifiedBy(userId);
	                nextTravelStatus.setLastModifiedDate(LocalDateTime.now());

	                return travelStatusRepository.save(nextTravelStatus);
	            });
	        } else {
	            return Flux.empty();
	        }
	    });
	}


	@Override
	public Flux<UserTravelHistoryReponse> getAllTravelRequestOfUserForCancellation(String empcode) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					if (userResponse != null && userResponse.getData() != null) {
						UserProfileVO user = userResponse.getData();
						return travelHistoryRepository.findByUserId(user.getId()).flatMap(travelHistory -> {
							return getTravelHistoryVOForCancellation(travelHistory);
						}).collectSortedList(Comparator.comparing(UserTravelHistoryReponse::getId))
								.flatMapMany(Flux::fromIterable)
								.sort(Comparator.comparing(UserTravelHistoryReponse::getId).reversed());
					} else {
						return Flux.empty();
					}
				}).onErrorResume(throwable -> {
					return Flux.empty();
				});
	}

	@Override
	public Flux<UserTravelHistoryReponse> filterTravelRequestDataOfUser(TravelHistoryVO travelHistoryVO,
			String empcode) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empcode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();

						Flux<TravelHistory> travelHistoryFlux;
						if (travelHistoryVO.getId() == null) {
							travelHistoryFlux = travelHistoryRepository
									.findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(user.getId(),
											travelHistoryVO.getFromDate(),
											(travelHistoryVO.getToDate() != null) ? travelHistoryVO.getToDate()
													: LocalDate.now());
						} else if (travelHistoryVO.getFromDate() == null) {
							travelHistoryFlux = travelHistoryRepository.findByUserIdAndToDateLessThanEqual(user.getId(),
									(travelHistoryVO.getToDate() != null) ? travelHistoryVO.getToDate()
											: LocalDate.now());
						} else {
							travelHistoryFlux = travelHistoryRepository
									.findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(user.getId(),
											travelHistoryVO.getFromDate(),
											(travelHistoryVO.getToDate() != null) ? travelHistoryVO.getToDate()
													: LocalDate.now());
						}
						return travelHistoryFlux.flatMap(wfhHistory -> {
							Flux<TravelStatusVO> travelStatusVOFlux = getTravelStatusFlux(wfhHistory);
							return getTravelHistoryVo(wfhHistory, travelStatusVOFlux);
						}).sort(Comparator.comparing(UserTravelHistoryReponse::getId).reversed());
					} else {
						return Flux.empty();
					}
				});
	}

	/*
	 * private Mono<UserTravelHistoryReponse>
	 * getTravelHistoryVOForCancellation(TravelHistory travelHistory) { return
	 * travelStatusRepository.findByTravelId(travelHistory.getId())
	 * .filter(travelStatus -> travelStatus.getStatusId() != 8).collectList()
	 * .flatMap(filteredTravelStatusList -> { if
	 * (!filteredTravelStatusList.isEmpty()) { TravelStatus latestTravelStatus =
	 * filteredTravelStatusList.stream()
	 * .max(Comparator.comparing(TravelStatus::getLastModifiedDate)).orElse(null);
	 * 
	 * if (latestTravelStatus != null && (latestTravelStatus.getStatusId() == 2 ||
	 * latestTravelStatus.getStatusId() == 1)) { return
	 * statusMasterRepository.findById(latestTravelStatus.getStatusId())
	 * .flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
	 * .defaultIfEmpty("").map(travelStatus -> { TravelHistoryVO
	 * originalTravelHistory = commonMapper .mapTravelHistoryFromBO(travelHistory);
	 * originalTravelHistory.setAppliedDate(
	 * travelHistory.getCreatedDate().toLocalDate());
	 * originalTravelHistory.setTravelStatus(travelStatus);
	 * 
	 * if(originalTravelHistory.getTravelReasonId()!=4){
	 * travelReasonRepository.findById(originalTravelHistory.getTravelReasonId()).
	 * map(value ->{ System.out.println("value ========================= "+
	 * value.getTravelReason());
	 * originalTravelHistory.setTravelReasonDesc(value.getTravelReasonDescription())
	 * ; return
	 * setUserTravelHistoryResponse(originalTravelHistory,latestTravelStatus,
	 * travelHistory); }); }
	 *//*
		 * if(originalTravelHistory.getTravelModeId()!=4){
		 * travelModeRepository.findById(originalTravelHistory.getTravelModeId()).map(
		 * value ->{
		 * originalTravelHistory.setTravelReasonDesc(value.getTravelModeDescription());
		 * return setUserTravelHistoryResponse(originalTravelHistory,latestTravelStatus,
		 * travelHistory); }); }
		 *//*
			 * return setUserTravelHistoryResponse(originalTravelHistory,latestTravelStatus,
			 * travelHistory); }); } else { return Mono.empty(); } } else { return
			 * Mono.empty(); } }); }
			 */
	private Mono<UserTravelHistoryReponse> getTravelHistoryVOForCancellation(TravelHistory travelHistory) {
		return travelStatusRepository.findByTravelId(travelHistory.getId())
				.filter(travelStatus -> travelStatus.getStatusId() != 8).collectList()
				.flatMap(filteredTravelStatusList -> {
					if (!filteredTravelStatusList.isEmpty()) {
						TravelStatus latestTravelStatus = filteredTravelStatusList.stream()
								.max(Comparator.comparing(TravelStatus::getLastModifiedDate)).orElse(null);

						if (latestTravelStatus != null
								&& (latestTravelStatus.getStatusId() == 2 || latestTravelStatus.getStatusId() == 1)) {
							return statusMasterRepository.findById(latestTravelStatus.getStatusId())
									.flatMap(statusMaster -> Mono.justOrEmpty(statusMaster.getStatusName()))
									.defaultIfEmpty("").map(travelStatus -> {
										TravelHistoryVO originalTravelHistory = commonMapper
												.mapTravelHistoryFromBO(travelHistory);
										originalTravelHistory
												.setAppliedDate(travelHistory.getCreatedDate().toLocalDate());
										originalTravelHistory.setTravelStatus(travelStatus);

										return originalTravelHistory;
									}).flatMap(originalTravelHistory -> {
										if (originalTravelHistory.getTravelDestinationId() != 4) {
											return travelLocationRepository
													.findById(originalTravelHistory.getTravelDestinationId())
													.map(value -> {
														originalTravelHistory.setTravelDestinationDesc(
																value.getTravelLocationDescription());
														return originalTravelHistory;
													});
										} else {
											return Mono.just(originalTravelHistory);
										}
									}).flatMap(originalTravelHistory -> {
										if (originalTravelHistory.getTravelOriginId() != 4) {
											return travelLocationRepository
													.findById(originalTravelHistory.getTravelOriginId()).map(value -> {
														originalTravelHistory.setTravelOriginDesc(
																value.getTravelLocationDescription());
														return originalTravelHistory;
													});
										} else {
											return Mono.just(originalTravelHistory);
										}
									}).flatMap(originalTravelHistory -> {
										if (originalTravelHistory.getTravelModeId() != 4) {
											return travelModeRepository
													.findById(originalTravelHistory.getTravelModeId()).map(value -> {
														originalTravelHistory.setTravelModeDesc(value.getTravelMode());
														return originalTravelHistory;
													});
										} else {
											return Mono.just(originalTravelHistory);
										}
									}).map(updatedTravelHistory -> setUserTravelHistoryResponse(updatedTravelHistory,
											latestTravelStatus, travelHistory));
						} else {
							return Mono.empty();
						}
					} else {
						return Mono.empty();
					}
				}).switchIfEmpty(Mono.empty());
	}

	private UserTravelHistoryReponse setUserTravelHistoryResponse(TravelHistoryVO originalTravelHistory,
			TravelStatus latestTravelStatus, TravelHistory travelHistory) {

		UserTravelHistoryReponse userTravelHistoryReponse = new UserTravelHistoryReponse();
		userTravelHistoryReponse = commonMapper.mapTravelHistoryUserResponseFromBO(originalTravelHistory);
		userTravelHistoryReponse.setFinalApproverLevel(latestTravelStatus.getApproverLevel());
		userTravelHistoryReponse.setUserId(travelHistory.getUserId());
		userTravelHistoryReponse.setEmpCode(originalTravelHistory.getEmpCode());
		userTravelHistoryReponse.setTravelId(travelHistory.getId());
		userTravelHistoryReponse.setAppliedDate(originalTravelHistory.getAppliedDate());
		userTravelHistoryReponse.setTravelReasonDesc(originalTravelHistory.getTravelReasonDesc());
		userTravelHistoryReponse.setTravelModeDesc(originalTravelHistory.getTravelModeDesc());
		byte[] imageData = travelHistory.getFileData();
		/*
		 * DataBufferFactory dataBufferFactory= new DefaultDataBufferFactory();
		 * DataBuffer dataBuffer= dataBufferFactory.wrap(imageData); Flux<DataBuffer>
		 * image= Flux.just(dataBuffer);
		 */
		userTravelHistoryReponse.setFileData(imageData);
		return userTravelHistoryReponse;
	}

	@Override
	public Flux<TravelStatusVO> getTravelStatusFluxNew(Integer travelId) {
		Flux<TravelStatus> travelStatusFlux = travelStatusRepository.findByTravelId(travelId);

		return travelStatusFlux.flatMap(travelStatus -> statusMasterRepository.findById(travelStatus.getStatusId())
				.flatMap(statusMaster -> webClientBuilder.build().get()
						.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-id/" + travelStatus.getApproverId())
						.retrieve().bodyToMono(UserResponse.class).flatMap(this::getApproverUserProfile)
						.map(approver -> {
							TravelStatusVO travelStatusVO = commonMapper.mapTravelStatusFromBO(travelStatus);
							if (!(travelStatusVO.getStatusId() == 1 || travelStatusVO.getStatusId() == 5
									|| travelStatusVO.getStatusId() == 8)) {
								travelStatusVO.setModifiedDate(travelStatus.getLastModifiedDate().toLocalDate());
								travelStatusVO.setApprovedDate(travelStatus.getLastModifiedDate().toLocalDate());
							}
							travelStatusVO.setStatus(statusMaster.getStatusName());
							travelStatusVO.setApproverName(approver.getFirstName() + " " + approver.getLastName());
							return travelStatusVO;
						})))
				.sort(Comparator.comparing(TravelStatusVO::getId));
	}
}