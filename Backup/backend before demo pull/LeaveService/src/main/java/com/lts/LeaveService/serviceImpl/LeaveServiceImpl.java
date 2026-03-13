package com.lts.LeaveService.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.lts.LeaveService.common.utils.Constants;
import com.lts.LeaveService.domain.Leave;
import com.lts.LeaveService.domain.LeaveCategory;
import com.lts.LeaveService.domain.LeaveType;
import com.lts.LeaveService.enums.LeaveStatus;
import com.lts.LeaveService.modal.LeaveCategoryVO;
import com.lts.LeaveService.modal.LeaveTypeVO;
import com.lts.LeaveService.modal.LeaveVO;

import com.lts.LeaveService.repository.LeaveCategoryRepository;
import com.lts.LeaveService.repository.LeaveRepository;
import com.lts.LeaveService.repository.LeaveTypeRepository;
import com.lts.LeaveService.responseModal.DelegateResponse;
import com.lts.LeaveService.responseModal.DelegateVO;
import com.lts.LeaveService.responseModal.HolidayResponse;
import com.lts.LeaveService.responseModal.HolidayVO;
import com.lts.LeaveService.responseModal.UserProfileVO;
import com.lts.LeaveService.responseModal.UserResponse;
import com.lts.LeaveService.service.LeaveService;
import com.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@Service
public class LeaveServiceImpl implements LeaveService {

	static final Logger log = LogManager.getLogger(LeaveServiceImpl.class);

	private final WebClient.Builder webClientBuilder;

	@Autowired
	public LeaveServiceImpl(WebClient.Builder webClientBuilder) {
		this.webClientBuilder = webClientBuilder;
	}

	@Autowired
	LeaveCategoryRepository leaveCategoryRepository;

	@Autowired
	LeaveTypeRepository leaveTypeRepository;

	@Autowired
	LeaveRepository leaveRepository;

	@Autowired
	CommonMapper commonMapper;

	public Flux<LeaveCategoryVO> getAllLeaveCategory() {
		return leaveCategoryRepository.findAll().sort(Comparator.comparing(LeaveCategory::getId))
				.flatMap(leaveCategory -> {
					LeaveCategoryVO leaveCategoryVO = commonMapper.mapLeaveCategoryFromBO(leaveCategory);
					return Mono.just(leaveCategoryVO);
				});
	}

	@Override
	public Flux<LeaveTypeVO> getAllLeaveType() {
		return leaveTypeRepository.findAll().sort(Comparator.comparing(LeaveType::getId)).flatMap(leaveType -> {
			LeaveTypeVO leaveTypeVO = commonMapper.mapLeaveTypeFromBO(leaveType);
			return Mono.just(leaveTypeVO);
		});
	}

	@Override
	public Flux<LeaveTypeVO> getAllLeaveTypeByCategory(Integer categoryId) {

		return leaveTypeRepository.findByFkLeaveCategoryId(categoryId).sort(Comparator.comparing(LeaveType::getId))
				.flatMap(leaveType -> {
					LeaveTypeVO leaveTypeVO = commonMapper.mapLeaveTypeFromBO(leaveType);
					return Mono.just(leaveTypeVO);
				});
	}

//	@Override
//	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
//		String username = leaveVO.getUsername();
//
//		return webClientBuilder.build().get().uri("http://localhost:8081/user/getUserByName/" + username).retrieve()
//				.bodyToMono(UserResponse.class).flatMap(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						String empLocation = user.getLocation();
//						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(),
//								leaveVO.getToDate()).flatMap(excludedDays -> {
//									long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(),
//											leaveVO.getToDate(), excludedDays);
//									leaveVO.setUserId(user.getId());
//									leaveVO.setMessage("Leave added successfully");
//									leaveVO.setStatus(0);
//									leaveVO.setNoOfDays((int) noOfWorkingDays);
//									Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
//
//									leaveBO.setCreatedBy(leaveVO.getUsername());
//									leaveBO.setCreationDate(LocalDateTime.now());
//									leaveBO.setLastModifiedBy(leaveVO.getUsername());
//									leaveBO.setLastModifiedDate(LocalDateTime.now());
//									return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
//										return webClientBuilder.build().get()
//												.uri("http://localhost:8081/user/deductEmployeeLeaveBalance/"
//														+ user.getId() + "/" + leaveVO.getLeaveTypeId())
//												.retrieve().toBodilessEntity().then(Mono.just(leaveVO));
//									}).doOnError(error -> {
//										System.err.println("Error while saving leaveVO: " + error.getMessage());
//									});
//								});
//					} else {
//						return Mono.just(leaveVO);
//					}
//				});
//	}

//	@Override
//	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
//		String username = leaveVO.getUsername();
//
//		return webClientBuilder.build().get().uri("http://localhost:8081/user/getUserByName/" + username).retrieve()
//				.bodyToMono(UserResponse.class).flatMap(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						String empLocation = user.getLocation();
//						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(),
//								leaveVO.getToDate()).flatMap(excludedDays -> {
//									long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(),
//											leaveVO.getToDate(), excludedDays);
//									leaveVO.setUserId(user.getId());
//									leaveVO.setMessage("Leave added successfully");
//									leaveVO.setStatus(0);
//									leaveVO.setNoOfDays((int) noOfWorkingDays);
//									Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
//
//									leaveBO.setCreatedBy(leaveVO.getUsername());
//									leaveBO.setCreationDate(LocalDateTime.now());
//									leaveBO.setLastModifiedBy(leaveVO.getUsername());
//									leaveBO.setLastModifiedDate(LocalDateTime.now());
//									return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
//										return webClientBuilder.build().get()
//												.uri("http://localhost:8081/user/deductEmployeeLeaveBalance/"
//														+ user.getId() + "/" + leaveVO.getLeaveTypeId())
//												.retrieve().toBodilessEntity().then(Mono.just(leaveVO));
//									}).doOnError(error -> {
//										System.err.println("Error while saving leaveVO: " + error.getMessage());
//									});
//								});
//					} else {
//						return Mono.just(leaveVO);
//					}
//				});
//	}

	@Override
	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
		String username = leaveVO.getUsername();

		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + username).retrieve()
				.bodyToMono(UserResponse.class).flatMap(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						String empLocation = user.getLocation();
						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(),
								leaveVO.getToDate()).flatMap(excludedDays -> {
									long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(),
											leaveVO.getToDate(), excludedDays);
									leaveVO.setUserId(user.getId());
									leaveVO.setMessage("Leave added successfully");
									leaveVO.setStatus(0);
									leaveVO.setNoOfDays((int) noOfWorkingDays);

									return webClientBuilder.build().get()
											.uri(Constants.DELEGATE_SERVICE_URL+"delegate/get-all-delegate-by-approver-id/"
													+ leaveVO.getApproverId())
											.retrieve().bodyToMono(DelegateResponse.class).flatMap(delegateVOs -> {
												List<DelegateVO> delegateVOList = delegateVOs.getData();

												if (!delegateVOList.isEmpty()) {
													boolean overlap = false;
													for (DelegateVO delegateVO : delegateVOList) {
														LocalDate leaveFromDate = delegateVO.getFromDate();
														LocalDate leaveToDate = delegateVO.getToDate();
														if (!(leaveToDate.isBefore(leaveVO.getFromDate())
																|| leaveFromDate.isAfter(leaveVO.getToDate()))) {
															overlap = true;
															leaveVO.setApproverStatus(2);
															leaveVO.setDelegateId(delegateVO.getDelegateId());
															break;
														}
													}
													if (!overlap) {
														leaveVO.setApproverStatus(0);
													}
												} else {
													leaveVO.setApproverStatus(0);
												}

												Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);

												leaveBO.setCreatedBy(leaveVO.getUsername());
												leaveBO.setCreationDate(LocalDateTime.now());
												leaveBO.setLastModifiedBy(leaveVO.getUsername());
												leaveBO.setLastModifiedDate(LocalDateTime.now());

												return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
													return webClientBuilder.build().get().uri(
															Constants.USER_SERVICE_URL+"user/deductEmployeeLeaveBalance/"
																	+ user.getId() + "/" + leaveVO.getLeaveTypeId()+ "/" + leaveVO.getNoOfDays())
															.retrieve().toBodilessEntity().then(Mono.just(leaveVO));
												});
											});
								});
					} else {
						return Mono.just(leaveVO);
					}
				});
	}

	private Mono<Long> fetchHolidaysAndCalculateExcludedDays(String empLocation, LocalDate fromDate, LocalDate toDate) {
		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL+"holiday/get-holidays-by-location/" + empLocation).retrieve()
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

	@Override
	public Flux<LeaveVO> cancelLeave(List<LeaveVO> leaveVOList) {
	    return Flux.fromIterable(leaveVOList)
	            .flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId())
	                    .flatMap(leave -> {
	                        if (leave.getFromDate().isBefore(LocalDate.now()) || leave.getStatus() == 1) {
	                            leave.setStatus(3);
	                            leave.setEmployeeComment(leaveVO.getEmployeeComment());

	                            return webClientBuilder.build()
	                                    .get()
	                                    .uri(Constants.DELEGATE_SERVICE_URL+"delegate/get-all-delegate-by-approver-id/" + leave.getApproverId())
	                                    .retrieve()
	                                    .bodyToMono(DelegateResponse.class)
	                                    .flatMap(delegateVOs -> {
	                                        List<DelegateVO> delegateVOList = delegateVOs.getData();

	                                        if (!delegateVOList.isEmpty()) {
	                                            boolean overlap = delegateVOList.stream()
	                                                    .anyMatch(delegateVO ->
	                                                            !(delegateVO.getToDate().isBefore(leave.getFromDate())
	                                                                    || delegateVO.getFromDate().isAfter(leave.getToDate())));

	                                            if (overlap) {
	                                                leave.setApproverStatus(2);
	                                                leaveVO.setDelegateId(delegateVOList.get(0).getDelegateId()); // Assuming you want to set the delegateId based on the first overlapping delegate
	                                            } else {
	                                                leave.setApproverStatus(0);
	                                            }
	                                        } else {
	                                            leave.setApproverStatus(0);
	                                        }

	                                        return leaveRepository.save(leave)
	                                                .flatMap(updatedLeave -> {
	                                                    LeaveVO updatedLeaveVO = commonMapper.mapLeaveFromBO(updatedLeave);
	                                                    updatedLeaveVO.setMessage("Leave canceled successfully");
	                                                    return Mono.just(updatedLeaveVO);
	                                                });
	                                    });
	                        } else {
	                            leave.setApproverStatus(10);
	                            leave.setStatus(2);
	                            leave.setEmployeeComment(leaveVO.getEmployeeComment());

	                            return leaveRepository.save(leave)
	                                    .flatMap(updatedLeave -> {
	                                        LeaveVO updatedLeaveVO = commonMapper.mapLeaveFromBO(updatedLeave);
	                                        updatedLeaveVO.setMessage("Leave canceled successfully");

	                                        return webClientBuilder.build()
	                                                .get()
	                                                .uri(Constants.USER_SERVICE_URL+"user/addEmployeeLeaveBalance/"
	                                                        + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                                                .retrieve()
	                                                .toBodilessEntity()
	                                                .thenReturn(updatedLeaveVO);
	                                    });
	                        }
	                    })
	            );
	           
	}


	@Override
	public Flux<LeaveVO> getAllLeaveOfUser(String userName) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + userName).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						return leaveRepository.findByUserId(user.getId()).flatMap(leave -> {
							return leaveTypeRepository.findById(leave.getLeaveTypeId()).flatMap(leaveType -> {
								leave.setLeaveType(Mono.just(leaveType));
								LeaveVO leaveVO = commonMapper.mapLeaveFromBO(leave);
								leaveVO.setLeaveStatus(mapToLeaveStatusEnum(leave.getStatus()));
								return webClientBuilder.build().get()
										.uri(Constants.USER_SERVICE_URL+"user/getUserById/" + leave.getApproverId())
										.retrieve().bodyToMono(UserResponse.class).map(approverResponse -> {
											if (approverResponse != null && approverResponse.getData() != null) {
												String approverName = approverResponse.getData().getFirstName() + " "
														+ approverResponse.getData().getLastName();
												leaveVO.setApproverName(approverName);
											}
											return leaveVO;
										});
							});
						}).collectSortedList((leave1, leave2) -> Integer.compare(leave1.getId(), leave2.getId()))
								.flatMapMany(Flux::fromIterable);
					} else {
						return Flux.empty();
					}
				});
	}

//	@Override
//	public Mono<Void> updateApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId) {
//		System.out.println("Entered");
//	    Flux<Leave> leavesToUpdate = leaveRepository
//	            .findByCreationDateBetweenAndApproverIdAndApproverStatus(fromDate, toDate, approverId, 0);
//	    
//	    return leavesToUpdate
//	            .flatMap(leave -> {
//	                leave.setApproverStatus(2);
//	                return leaveRepository.save(leave);
//	            })
//	            .then()
//	            .switchIfEmpty(Mono.empty());
//	}

//	@Override
//	public Mono<Void> updateApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId) {
//
//	    return leaveRepository
//	            .findByApproverIdAndApproverStatus(approverId, 0)
//	            .filter(leave -> {
//	                LocalDate leaveFromDate = leave.getFromDate();
//	                LocalDate leaveToDate = leave.getToDate();
//
//	                boolean condition1 = (leaveFromDate.isBefore(fromDate) && (leaveToDate.isEqual(toDate) || (leaveToDate.isAfter(fromDate) && leaveToDate.isBefore(toDate))));
//	                boolean condition2 = (leaveFromDate.isEqual(fromDate) && (leaveToDate.isEqual(toDate) || (leaveToDate.isAfter(fromDate) && leaveToDate.isBefore(toDate)) || leaveToDate.isAfter(toDate) ));
//	                boolean condition3 = (leaveFromDate.isAfter(fromDate) && leaveFromDate.isBefore(toDate) && ((leaveToDate.isAfter(fromDate) && leaveToDate.isBefore(toDate) )|| leaveToDate.isEqual(toDate) || leaveToDate.isAfter(toDate)));
//
//	                return condition1 || condition2 || condition3;
//	            })
//	            .flatMap(leave -> {
//	                leave.setApproverStatus(2);
//	                return leaveRepository.save(leave);
//	            })
//	            .then()
//	            .switchIfEmpty(Mono.empty());
//	}

	@Override
	public Mono<Void> updateApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId,
			Integer delegateId) {
		return leaveRepository.findByApproverIdAndApproverStatus(approverId, 0).filter(leave -> {
			LocalDate leaveFromDate = leave.getFromDate();
			LocalDate leaveToDate = leave.getToDate();

			return !(leaveToDate.isBefore(fromDate) || leaveFromDate.isAfter(toDate));
		}).flatMap(leave -> {
			leave.setApproverStatus(2);
			leave.setDelegateId(delegateId);
			return leaveRepository.save(leave);
		}).then();
	}
	
	@Override
	public Flux<LeaveVO> getAllLeaveForCancellation(String userName) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + userName).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						Integer userId = user.getId();

						Flux<Leave> leaveFlux = leaveRepository.findByApproverIdAndApproverStatusAndStatus(userId, 0,
								3);

						return leaveFlux.flatMap(leave -> {
							return leaveTypeRepository.findById(leave.getLeaveTypeId()).flatMap(leaveType -> {
								leave.setLeaveType(Mono.just(leaveType));
								LeaveVO leaveVO = commonMapper.mapLeaveFromBO(leave);
								leaveVO.setLeaveStatus(mapToLeaveStatusEnum(leave.getStatus()));

								return webClientBuilder.build().get()
										.uri(Constants.USER_SERVICE_URL+"user/getUserById/" + leave.getUserId()).retrieve()
										.bodyToMono(UserResponse.class).map(userResponse -> {
											if (userResponse != null && userResponse.getData() != null) {
												String employeeName = userResponse.getData().getFirstName() + " "
														+ userResponse.getData().getLastName();
												leaveVO.setEmployeeName(employeeName);
											}
											return leaveVO;
										});
							});
						})
			                    .sort((leaveVO1, leaveVO2) -> Integer.compare(leaveVO1.getId(), leaveVO2.getId())); // Sort based on ID

					} else {
						return Flux.empty();
					}
				});
	}

	@Override
	public Flux<LeaveVO> getAllLeaveForDelegateCancellation(String userName) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + userName).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();

						return webClientBuilder.build().get()
								.uri(Constants.DELEGATE_SERVICE_URL+"delegate/get-all-delegate-by-delegate-id/" + user.getId())
								.retrieve().bodyToMono(DelegateResponse.class).flatMapMany(delegateVOs -> {
									List<DelegateVO> delegateVOList = delegateVOs.getData();
									List<Flux<LeaveVO>> leaveMonos = new ArrayList<>();

									if (!delegateVOList.isEmpty()) {
										for (DelegateVO delegateVO : delegateVOList) {
											Flux<LeaveVO> leaveMono = leaveRepository
													.findByApproverIdAndDelegateIdAndApproverStatusAndStatus(
															delegateVO.getApproverId(), delegateVO.getDelegateId(), 2, 3)
													.flatMap(leave -> {
														return leaveTypeRepository.findById(leave.getLeaveTypeId())
																.flatMap(leaveType -> {
																	leave.setLeaveType(Mono.just(leaveType));
																	LeaveVO leaveVO = commonMapper
																			.mapLeaveFromBO(leave);
																	leaveVO.setLeaveStatus(
																			mapToLeaveStatusEnum(leave.getStatus()));

																	return webClientBuilder.build().get().uri(
																			Constants.USER_SERVICE_URL+"user/getUserById/"
																					+ leave.getUserId())
																			.retrieve().bodyToMono(UserResponse.class)
																			.map(userResponse -> {
																				if (userResponse != null && userResponse
																						.getData() != null) {
																					String employeeName = userResponse
																							.getData().getFirstName()
																							+ " "
																							+ userResponse.getData()
																									.getLastName();
																					leaveVO.setEmployeeName(
																							employeeName);
																				}
																				return leaveVO;
																			});
																});
													});

											leaveMonos.add(leaveMono);
										}
									}

									return Flux.merge(leaveMonos)
	                                        .sort(Comparator.comparing(LeaveVO::getId));
								});
					} else {
						return Flux.empty();
					}
				});
	}

	@Override
	public Flux<LeaveVO> getAllLeaveForApproval(String userName) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + userName).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();
						Integer userId = user.getId();

						Flux<Leave> leaveFlux = leaveRepository.findByApproverIdAndApproverStatusAndStatus(userId, 0,
								0);

						return leaveFlux.flatMap(leave -> {
							return leaveTypeRepository.findById(leave.getLeaveTypeId()).flatMap(leaveType -> {
								leave.setLeaveType(Mono.just(leaveType));
								LeaveVO leaveVO = commonMapper.mapLeaveFromBO(leave);
								leaveVO.setLeaveStatus(mapToLeaveStatusEnum(leave.getStatus()));

								return webClientBuilder.build().get()
										.uri(Constants.USER_SERVICE_URL+"user/getUserById/" + leave.getUserId()).retrieve()
										.bodyToMono(UserResponse.class).map(userResponse -> {
											if (userResponse != null && userResponse.getData() != null) {
												String employeeName = userResponse.getData().getFirstName() + " "
														+ userResponse.getData().getLastName();
												leaveVO.setEmployeeName(employeeName);
											}
											return leaveVO;
										});
							});
						})
	                    .sort((leaveVO1, leaveVO2) -> Integer.compare(leaveVO1.getId(), leaveVO2.getId())); 

					} else {
						return Flux.empty();
					}
				});
	}

	@Override
	public Flux<LeaveVO> getAllLeaveForDelegateApproval(String userName) {
		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + userName).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(response -> {
					if (response != null && response.getData() != null) {
						UserProfileVO user = response.getData();

						return webClientBuilder.build().get()
								.uri(Constants.DELEGATE_SERVICE_URL+"delegate/get-all-delegate-by-delegate-id/" + user.getId())
								.retrieve().bodyToMono(DelegateResponse.class).flatMapMany(delegateVOs -> {
									List<DelegateVO> delegateVOList = delegateVOs.getData();
									List<Flux<LeaveVO>> leaveMonos = new ArrayList<>();

									if (!delegateVOList.isEmpty()) {
										for (DelegateVO delegateVO : delegateVOList) {
											Flux<LeaveVO> leaveMono = leaveRepository
													.findByApproverIdAndDelegateIdAndApproverStatusAndStatus(
															delegateVO.getApproverId(), delegateVO.getDelegateId(), 2, 0)
													.flatMap(leave -> {
														return leaveTypeRepository.findById(leave.getLeaveTypeId())
																.flatMap(leaveType -> {
																	leave.setLeaveType(Mono.just(leaveType));
																	LeaveVO leaveVO = commonMapper
																			.mapLeaveFromBO(leave);
																	leaveVO.setLeaveStatus(
																			mapToLeaveStatusEnum(leave.getStatus()));

																	return webClientBuilder.build().get().uri(
																			Constants.USER_SERVICE_URL+"user/getUserById/"
																					+ leave.getUserId())
																			.retrieve().bodyToMono(UserResponse.class)
																			.map(userResponse -> {
																				if (userResponse != null && userResponse
																						.getData() != null) {
																					String employeeName = userResponse
																							.getData().getFirstName()
																							+ " "
																							+ userResponse.getData()
																									.getLastName();
																					leaveVO.setEmployeeName(
																							employeeName);
																				}
																				return leaveVO;
																			});
																});
													});

											leaveMonos.add(leaveMono);
										}
									}

									return Flux.merge(leaveMonos)
	                                        .sort(Comparator.comparing(LeaveVO::getId));
								});
					} else {
						return Flux.empty();
					}
				});
	}

//	@Override
//	public Flux<LeaveVO> approveLeave(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(1);
//					leave.setStatus(1);
//					leave.setManagerComment(leaveVO.getManagerComment());
//					webClientBuilder.build().get().uri(
//							Constants.USER_SERVICE_URL+"/addEmployeeLeaveAllocated/"+leave.getUserId()+"/"+leave.getLeaveTypeId()+"/"+leave.getNoOfDays())
//							.retrieve().toBodilessEntity().then(Mono.just(leaveVO));
//					return leaveRepository.save(leave).map(updatedLeave -> {
//						LeaveVO updatedLeaveVO = new LeaveVO();
//						updatedLeaveVO.setId(updatedLeave.getId());
//						updatedLeaveVO.setMessage("Leave Approved successfully");
//						return updatedLeaveVO;
//					});
//				}));
//	}
	
	@Override
	public Flux<LeaveVO> approveLeave(List<LeaveVO> leaveVOList) {
	    return Flux.fromIterable(leaveVOList)
	            .flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
	                leave.setApproverStatus(1);
	                leave.setStatus(1);
	                leave.setManagerComment(leaveVO.getManagerComment());
	                
	                Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
	                
	                Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveAllocated/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                return Mono.when(updatedLeaveMono, webClientCall)
	                        .then(Mono.just(leaveVO));
	            }));
	}
	
	@Override
	public Flux<LeaveVO> rejectLeave(List<LeaveVO> leaveVOList) {
	    return Flux.fromIterable(leaveVOList)
	            .flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
	            	leave.setApproverStatus(4);
					leave.setStatus(4);
					leave.setManagerComment(leaveVO.getManagerComment());
	                
	                Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
	                
	                Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                return Mono.when(updatedLeaveMono, webClientCall)
	                        .then(Mono.just(leaveVO));
	            }));
	}

	@Override
	public Flux<LeaveVO> delegateApproveLeave(List<LeaveVO> leaveVOList) {
	    return Flux.fromIterable(leaveVOList)
	            .flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
	            	leave.setApproverStatus(3);
					leave.setStatus(1);
					leave.setManagerComment(leaveVO.getManagerComment());
	                
	                Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
	                
	                Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveAllocated/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                return Mono.when(updatedLeaveMono, webClientCall)
	                        .then(Mono.just(leaveVO));
	            }));
	}
	
	@Override
	public Flux<LeaveVO> delegateRejectLeave(List<LeaveVO> leaveVOList) {
	    return Flux.fromIterable(leaveVOList)
	            .flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
	            	leave.setApproverStatus(5);
					leave.setStatus(4);
					leave.setManagerComment(leaveVO.getManagerComment());
	                
	                Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
	                
	                Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                return Mono.when(updatedLeaveMono, webClientCall)
	                        .then(Mono.just(leaveVO));
	            }));
	}
	

	private LeaveStatus mapToLeaveStatusEnum(int status) {

		switch (status) {
		case 0:
			return LeaveStatus.PENDING;
		case 1:
			return LeaveStatus.APPROVED;
		case 2:
			return LeaveStatus.CANCELED;
		case 3:
			return LeaveStatus.REQUEST_FOR_CANCEL;
		case 4:
			return LeaveStatus.APPROVAL_REJECTED;
		case 5:
			return LeaveStatus.CANCELLATION_REJECTED;
		default:
			throw new IllegalArgumentException("Invalid display mode value: " + status);
		}
	}
	
	@Override
	public Flux<LeaveVO> approveCancel(List<LeaveVO> leaveVOList) {
	    return Flux.fromIterable(leaveVOList)
	            .flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
	            	leave.setApproverStatus(6);
					leave.setStatus(2);
					leave.setManagerComment(leaveVO.getManagerComment());
	                
	                Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
	                
	                Mono<ResponseEntity<Void>> webClientCall1 = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/deductEmployeeLeaveAllocated/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                return Mono.when(updatedLeaveMono, webClientCall1, webClientCall)
	                        .then(Mono.just(leaveVO));
	            }));
	}

	@Override
	public Flux<LeaveVO> rejectCancel(List<LeaveVO> leaveVOList) {
		return Flux.fromIterable(leaveVOList)
				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
					leave.setApproverStatus(8);
					leave.setStatus(5);
					leave.setManagerComment(leaveVO.getManagerComment());
					return leaveRepository.save(leave).map(updatedLeave -> {
						LeaveVO updatedLeaveVO = new LeaveVO();
						updatedLeaveVO.setId(updatedLeave.getId());
						updatedLeaveVO.setMessage("Leave Cancelled successfully");
						return updatedLeaveVO;
					});
				}));
	}
	
	@Override
	public Flux<LeaveVO> delegateApproveCancel(List<LeaveVO> leaveVOList) {
	    return Flux.fromIterable(leaveVOList)
	            .flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
	            	leave.setApproverStatus(7);
					leave.setStatus(2);
					leave.setManagerComment(leaveVO.getManagerComment());
	                
	                Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
	                
	                Mono<ResponseEntity<Void>> webClientCall1 = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build()
	                        .get()
	                        .uri(Constants.USER_SERVICE_URL + "/user/deductEmployeeLeaveAllocated/" + leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
	                        .retrieve()
	                        .toBodilessEntity();
	                
	                return Mono.when(updatedLeaveMono, webClientCall1, webClientCall)
	                        .then(Mono.just(leaveVO));
	            }));
	}

	@Override
	public Flux<LeaveVO> delegateRejectCancel(List<LeaveVO> leaveVOList) {
		return Flux.fromIterable(leaveVOList)
				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
					leave.setApproverStatus(9);
					leave.setStatus(5);
					leave.setManagerComment(leaveVO.getManagerComment());
					return leaveRepository.save(leave).map(updatedLeave -> {
						LeaveVO updatedLeaveVO = new LeaveVO();
						updatedLeaveVO.setId(updatedLeave.getId());
						updatedLeaveVO.setMessage("Leave Approved successfully");
						return updatedLeaveVO;
					});
				}));
	}

	@Override
	public Mono<LeaveTypeVO> getAllLeaveTypeById(Integer leaveTypeId) {
		return leaveTypeRepository.findById(leaveTypeId).map(leaveType -> commonMapper.mapLeaveTypeFromBO(leaveType));

	}

}
