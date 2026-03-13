//package com.lts.travelservice.service.serviceImpl;
//
//import java.time.DayOfWeek;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.util.List;
//
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//import org.springframework.web.reactive.function.client.WebClient;
//
//import com.lts.common.utils.mapper.CommonMapper;
//import com.lts.travelservice.TravelserviceApplication;
//import com.lts.travelservice.domain.TravelApprovalStatusVO;
//import com.lts.travelservice.domain.TravelModeVO;
//import com.lts.travelservice.domain.TravelReasonVO;
//import com.lts.travelservice.domain.TravelHistoryVO;
//import com.lts.travelservice.entity.TravelStatus;
//import com.lts.travelservice.entity.TravelMode;
//import com.lts.travelservice.entity.TravelReason;
//import com.lts.travelservice.entity.TravelRequest;
//import com.lts.travelservice.enums.Status;
//import com.lts.travelservice.exception.AlreadyExistsException;
//import com.lts.travelservice.repository.TravelStatusRepository;
//import com.lts.travelservice.repository.TravelModeRepository;
//import com.lts.travelservice.repository.TravelReasonRepository;
//import com.lts.travelservice.repository.TravelHistoryRepository;
//import com.lts.travelservice.responseModal.HolidayResponse;
//import com.lts.travelservice.responseModal.HolidayVO;
//import com.lts.travelservice.responseModal.UserProfileVO;
//import com.lts.travelservice.responseModal.UserResponse;
//import com.lts.travelservice.service.TravelService;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//@Service
//public class TravelServiceImpl implements TravelService {
//
//	private final static Logger LOGGER = LoggerFactory.getLogger(TravelserviceApplication.class);
//
//	private final WebClient.Builder webClientBuilder;
//
//	@Autowired
//	public TravelServiceImpl(WebClient.Builder webClientBuilder) {
//		this.webClientBuilder = webClientBuilder.baseUrl("http://localhost:8081");
//	}
//
//	@Autowired
//	TravelModeRepository travelModeRepo;
//	@Autowired
//	TravelReasonRepository travelReasonRepo;
//	@Autowired
//	TravelHistoryRepository travelRequestRepo;
//	@Autowired
//	TravelStatusRepository travelApprovalRepo;
//	@Autowired
//	CommonMapper commonMapper;
//
//	// Create and save a new TravelMode entity
//	@Override
//	public Mono<TravelModeVO> createTravelMode(TravelModeVO travelModeVO) {
//		LOGGER.info("TravelServiceImpl : createTravelMode Started");
//		TravelMode travelMode = commonMapper.mapFromTravelModeVO(travelModeVO);
//		travelMode.setEnabled(true);
//		travelMode.setTravelMode(travelModeVO.getTravelMode());
//
//		return Mono.defer(() -> {
//			return travelModeRepo.save(travelMode).map(savedTravelMode -> {
//				travelModeVO.setId(savedTravelMode.getId());
//				travelModeVO.setMessage("Travel Mode Created");
//				return travelModeVO;
//			});
//		});
//	}
//
//	public Mono<TravelModeVO> updateTravelMode(TravelModeVO travelModeVO) {
//		LOGGER.info("TravelServiceImpl : updateTravelMode Started");
//		return travelModeRepo.findById(travelModeVO.getId()).flatMap(mode -> {
//			mode.setTravelMode(travelModeVO.getTravelMode());
//			mode.setEnabled(travelModeVO.isEnabled());
//			return travelModeRepo.save(mode).map(savedMode -> {
//				TravelModeVO updatedTravelMode = commonMapper.mapFromTravelModeBO(mode);
//				updatedTravelMode.setMessage("Travel Mode Updated");
//				return updatedTravelMode;
//			});
//		});
//	}
//
//	public Mono<TravelModeVO> deleteTravelMode(TravelModeVO travelModeVO) {
//		LOGGER.info("TravelServiceImpl : deleteTravelMode Started");
//		return travelModeRepo.deleteById(travelModeVO.getId()).then(Mono.just(travelModeVO));
//	}
//
//	// Create and save a new TravelReason entity, check for duplicates
//	@Override
//	public Mono<TravelReasonVO> createTravelReason(TravelReasonVO travelReasonVO) {
//		LOGGER.info("TravelServiceImpl : createTravelReason Started");
//		return travelReasonRepo.findByTravelReason(travelReasonVO.getTravelReason()).hasElements()
//				.flatMap(travelReasonExists -> {
//					if (travelReasonExists) {
//						return Mono.error(new AlreadyExistsException("Travel reason already exists"));
//					} else {
//						TravelReason travelReason = commonMapper.mapFromTravelReasonVO(travelReasonVO);
//						travelReason.setEnabled(true);
//						travelReason.setTravelReason(travelReasonVO.getTravelReason());
//
//						return travelReasonRepo.save(travelReason).map(savedTravelReason -> {
//							travelReasonVO.setMessage("Travel Reason Created");
//							return travelReasonVO;
//						});
//					}
//				});
//	}
//
//	public Mono<TravelReasonVO> updateTravelReason(TravelReasonVO travelReasonVO) {
//		LOGGER.info("TravelServiceImpl : updateTravelReason Started");
//		return travelReasonRepo.findById(travelReasonVO.getId()).flatMap(reason -> {
//			reason.setTravelReason(travelReasonVO.getTravelReason());
//			reason.setEnabled(travelReasonVO.isEnabled());
//			return travelReasonRepo.save(reason).map(savedMode -> {
//				TravelReasonVO updatedReasonMode = commonMapper.mapFromTravelReasonBO(reason);
//				updatedReasonMode.setMessage("Travel Reason Updated");
//				return updatedReasonMode;
//			});
//		});
//	}
//
//	public Mono<TravelReasonVO> deleteTravelReason(TravelReasonVO travelReasonVO) {
//		LOGGER.info("TravelServiceImpl : deleteTravelReason Started");
//		return travelReasonRepo.deleteById(travelReasonVO.getId()).then(Mono.just(travelReasonVO));
//	}
//
//	// Retrieve all TravelMode entities and map them to DTOs
//	@Override
//	public Flux<TravelModeVO> getAllTravelMode() {
//		LOGGER.info("TravelServiceImpl : getAllTravelMode Started");
//		return travelModeRepo.findAll().map(travelMode -> commonMapper.mapFromTravelModeBO(travelMode));
//	}
//
//	// Retrieve all TravelReason entities and map them to DTOs
//	@Override
//	public Flux<TravelReasonVO> getAllTravelReason() {
//		LOGGER.info("TravelServiceImpl : getAllTravelReason Started");
//		return travelReasonRepo.findAll().map(travelReason -> commonMapper.mapFromTravelReasonBO(travelReason));
//	}
//
//	@Override
//	public Mono<TravelHistoryVO> addTravelRequestByEmpId(TravelHistoryVO travelRequestVO, String empCode) {
//		LOGGER.info("TravelServiceImpl : addTravelRequestByEmpId Started");
//		return webClientBuilder.build().get().uri("/user/getUserByEmpCode/{empCode}", empCode).retrieve()
//				.bodyToMono(UserResponse.class).flatMap(userResponse -> {
//					UserProfileVO user = userResponse.getData();
//					if (user == null) {
//						return Mono.error(new RuntimeException("User not found with empCode: " + empCode));
//					}
//
//					TravelApprovalStatusVO travelApprovalVO = new TravelApprovalStatusVO();
//					TravelStatus travelApproval = commonMapper.mapFromTravelApprovalStatusVO(travelApprovalVO);
//
//					if (travelRequestVO.getAccountHeadId() != null) {
//						travelApproval.setAccountHeadId(travelRequestVO.getAccountHeadId());
//						travelApproval.setAccountHeadStatus(2);
//					}
//					if (travelRequestVO.getIndiaHeadId() != null) {
//						travelApproval.setIndiaHeadId(travelRequestVO.getIndiaHeadId());
//						travelApproval.setIndiaHeadStatus(2);
//					}
//					if (travelRequestVO.getManagerId() != null) {
//						travelApproval.setManagerId(travelRequestVO.getManagerId());
//						travelApproval.setManagerStatus(2);
//					}
//					if (travelRequestVO.getHrHeadId() != null) {
//						travelApproval.setHrHeadId(travelRequestVO.getHrHeadId());
//						travelApproval.setHrHeadStatus(2);
//
//					}
//					System.out.println("TravelApproval" + travelApproval);
//					return travelApprovalRepo.save(travelApproval).flatMap(savedTravelApproval -> {
//						LocalDate fromDate = travelRequestVO.getFromDate();
//						LocalDate toDate = travelRequestVO.getToDate();
//
////						final long[] days = { 0 }; // Define as final array
////						String empLocation = user.getLocation();
////						LocalDate currentDate = fromDate;
////						while (!currentDate.isAfter(toDate)) {
////							if (currentDate.getDayOfWeek() != DayOfWeek.SATURDAY
////									&& currentDate.getDayOfWeek() != DayOfWeek.SUNDAY) {
////								days[0]++;
////							}
////							currentDate = currentDate.plusDays(1);
////						}
//						long days = 0;
//
//						LocalDate currentDate = fromDate;
//						while (!currentDate.isAfter(toDate)) {
//							days++;
//							currentDate = currentDate.plusDays(1);
//						}
//
//						// Retrieve holidays for the given location
////						return webClientBuilder.build().get().uri("/holiday/get-holidays-by-location/" + empLocation)
////								.retrieve().bodyToMono(HolidayResponse.class) // Use Mono
////								.flatMap(holidayResponse -> {
////									List<HolidayVO> holidays = holidayResponse.getData();
//						//
////									// Filter out holidays from the date range
////									long excludedDays = holidays.stream()
////											.filter(holiday -> holiday.getHolidayDate().isAfter(fromDate.minusDays(1))
////													&& holiday.getHolidayDate().isBefore(toDate.plusDays(1)))
////											.count();
//						//
////									// Calculate the number of days excluding holidays
////									long daysWithoutHolidays = days[0] - excludedDays;
//						TravelRequest travelRequest = commonMapper.mapFromTravelRequestVO(travelRequestVO);
//						travelRequest.setUserId(user.getId());
//						travelRequest.setFromDate(fromDate);
//						travelRequest.setToDate(toDate);
//						travelRequest.setNoOfDays((int) days);
//						travelRequest.setStatusId(2);
//						travelRequest.setManagerComments(travelRequestVO.getManagerComments());
//						travelRequest.setTravelReasonName(travelRequestVO.getTravelReasonName());
//						travelRequest.setTravelModeName(travelRequestVO.getTravelModeName());
//						travelRequest.setCreatedBy(user.getUsername());
//						travelRequest.setCreationDate(LocalDateTime.now());
//						travelRequest.setLastModifiedBy(user.getUsername());
//						travelRequest.setLastModifiedDate(LocalDateTime.now());
//						travelRequest.setEnabled(true);
//						travelRequest.setTravelApprovalStatus(savedTravelApproval.getId());
//						return travelRequestRepo.save(travelRequest).flatMap(savedTravelRequest -> {
//							System.out.println("SAvedTravelApproval" + savedTravelApproval);
//							travelRequestVO.setMessage("Travel Request Created");
//							return Mono.just(travelRequestVO);
//						});
//
//					});
//				});
//	}
//
//	public Flux<TravelHistoryVO> getTravelRequestsByEmpCode(String empCode) {
//		LOGGER.info("TravelServiceImpl : getTravelRequestsByEmpCode Started");
//		// Make a request to get user information by employee code
//		return webClientBuilder.build().get().uri("/user/getUserByEmpCode/{empCode}", empCode).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
//					if (userResponse != null && userResponse.getData() != null) {
//						UserProfileVO user = userResponse.getData();
//						// Find travel requests by user ID
//						return travelRequestRepo.findByUserId(user.getId()).flatMap(travelRequest -> {
//							TravelHistoryVO travelVO = commonMapper.mapFromTravelRequestBO(travelRequest);
//							travelVO.setStatus(mapToStatusEnum(travelRequest.getStatusId()));
//
//							// Make a request to get the approver information
////							return webClientBuilder.build().get()
////									.uri("/user/getUserById/" + travelRequest.getApproverId()).retrieve()
////									.bodyToMono(UserResponse.class).map(approverResponse -> {
////										if (approverResponse != null && approverResponse.getData() != null) {
////											String approverName = approverResponse.getData().getFirstName() + " "
////													+ approverResponse.getData().getLastName();
////											travelVO.setApproverName(approverName);
////										}
////										return travelVO;
////									});
//							return webClientBuilder.build().get()
//									.uri("/user/getUserById/{userId}", travelRequest.getUserId())
//									.retrieve().bodyToMono(UserResponse.class).map(empName -> {
//										if (empName != null && empName.getData() != null) {
//											String EmployeeName = empName.getData().getFirstName()
//													+ " " + empName.getData().getLastName();
//											travelVO.setEmpName(EmployeeName);
//										}
//										return travelVO;
//									});
//						}).collectSortedList(
//								(request1, request2) -> Integer.compare(request1.getId(), request2.getId()))
//								.flatMapMany(Flux::fromIterable);
//					} else {
//						// No user data found, return an empty Flux
//						return Flux.empty();
//					}
//				});
//	}
//
//	public Flux<TravelHistoryVO> updateTravelCancelRequests(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl : updateTravelCancelRequests Started");
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//
//					LocalDate currentDate = LocalDate.now();
//					if (travelRequest.getFromDate().isAfter(currentDate) && travelRequest.getStatusId().equals(2)) {
//						// for future date and pending status
//						// change status to pending
//						travelRequest.setStatusId(3);
//						travelRequest.setEmpComments(requests.getEmpComments());
//					} else if (travelRequest.getFromDate().isAfter(currentDate)
//							&& travelRequest.getStatusId().equals(0)) {
//						// for future date and approved status
//						travelRequest.setStatusId(4);
//						travelRequest.setEmpComments(requests.getEmpComments());
//
//					} else if (!travelRequest.getFromDate().isAfter(currentDate)
//							&& travelRequest.getStatusId().equals(0)) {
//						// for past date and approved status
//						travelRequest.setStatusId(4);
//						travelRequest.setEmpComments(requests.getEmpComments());
//
//					}
//					return travelRequestRepo.save(travelRequest);
//				}).map(updatedRequest -> {
//					TravelHistoryVO travelRequestVO = new TravelHistoryVO();
//					travelRequestVO.setId(updatedRequest.getId());
//					travelRequestVO.setMessage("Travel request updated");
//					return travelRequestVO;
//				}));
//	}
//
//	public Status mapToStatusEnum(Integer status) {
//		switch (status) {
//		case 0:
//			return Status.APPROVED;
//		case 1:
//			return Status.REJECTED;
//		case 2:
//			return Status.PENDING;
//		case 3:
//			return Status.CANCELLED;
//		case 4:
//			return Status.REQUESTCANCELLATION;
//		default:
//			throw new IllegalArgumentException("Invalid status value: " + status);
//		}
//	}
//
//	public Flux<TravelHistoryVO> getTravelRequestsForManagerApprovals(String empCode) {
//		LOGGER.info("TravelServiceImpl : getTravelRequestsForManagerApprovals Started");
//
//		return webClientBuilder.build().get().uri("/user/getUserByEmpCode/{empCode}", empCode).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
//					if (userResponse != null && userResponse.getData() != null) {
//						UserProfileVO user = userResponse.getData();
//						return travelApprovalRepo.findByManagerIdAndManagerStatus(user.getId(), 2).flatMap(approval -> {
//							return travelRequestRepo.findByTravelApprovalStatus(approval.getId())
//									.flatMap(savedRequest -> {
//										TravelHistoryVO travelReqVO = commonMapper.mapFromTravelRequestBO(savedRequest);
//										travelReqVO.setStatus(mapToStatusEnum(savedRequest.getStatusId()));
//
//										return webClientBuilder.build().get()
//												.uri("/user/getUserById/{userId}", savedRequest.getUserId()).retrieve()
//												.bodyToMono(UserResponse.class).map(empName -> {
//													if (empName != null && empName.getData() != null) {
//														String EmployeeName = empName.getData().getFirstName() + " "
//																+ empName.getData().getLastName();
//														travelReqVO.setEmpName(EmployeeName);
//													}
//													return travelReqVO;
//												});
//									});
//						});
//					}
//					return Flux.empty();
//				});
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> getTravelRequestsForAccountHeadApprovals(String empCode) {
//		LOGGER.info("TravelServiceImpl : getTravelRequestsForAccountHeadApprovals Started");
//
//		return webClientBuilder.build().get().uri("/user/getUserByEmpCode/{empCode}", empCode).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
//					if (userResponse != null && userResponse.getData() != null) {
//						UserProfileVO user = userResponse.getData();
//						return travelApprovalRepo.findByAccountHeadIdAndAccountHeadStatus(user.getId(), 2)
//								.flatMap(approval -> {
//									return travelRequestRepo.findByTravelApprovalStatus(approval.getId())
//											.flatMap(savedRequest -> {
//												TravelHistoryVO travelReqVO = commonMapper
//														.mapFromTravelRequestBO(savedRequest);
//												travelReqVO.setStatus(mapToStatusEnum(savedRequest.getStatusId()));
//
//												return webClientBuilder.build().get()
//														.uri("/user/getUserById/{userId}", savedRequest.getUserId())
//														.retrieve().bodyToMono(UserResponse.class).map(empName -> {
//															if (empName != null && empName.getData() != null) {
//																String EmployeeName = empName.getData().getFirstName()
//																		+ " " + empName.getData().getLastName();
//																travelReqVO.setEmpName(EmployeeName);
//															}
//															return travelReqVO;
//														});
//											});
//								});
//					}
//					return Flux.empty();
//				});
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> getTravelRequestsForHrHeadApprovals(String empCode) {
//		LOGGER.info("TravelServiceImpl : getTravelRequestsForHrHeadApprovals Started");
//
//		return webClientBuilder.build().get().uri("/user/getUserByEmpCode/{empCode}", empCode).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
//					if (userResponse != null && userResponse.getData() != null) {
//						UserProfileVO user = userResponse.getData();
//						return travelApprovalRepo.findByHrHeadIdAndHrHeadStatus(user.getId(), 2).flatMap(approval -> {
//							return travelRequestRepo.findByTravelApprovalStatus(approval.getId())
//									.flatMap(savedRequest -> {
//										TravelHistoryVO travelReqVO = commonMapper.mapFromTravelRequestBO(savedRequest);
//										travelReqVO.setStatus(mapToStatusEnum(savedRequest.getStatusId()));
//
//										return webClientBuilder.build().get()
//												.uri("/user/getUserById/{userId}", savedRequest.getUserId()).retrieve()
//												.bodyToMono(UserResponse.class).map(empName -> {
//													if (empName != null && empName.getData() != null) {
//														String EmployeeName = empName.getData().getFirstName() + " "
//																+ empName.getData().getLastName();
//														travelReqVO.setEmpName(EmployeeName);
//													}
//													return travelReqVO;
//												});
//									});
//						});
//					}
//					return Flux.empty();
//				});
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> getTravelRequestsForIndiaHeadApprovals(String empCode) {
//		LOGGER.info("TravelServiceImpl : getTravelRequestsForIndiaHeadApprovals Started");
//
//		return webClientBuilder.build().get().uri("/user/getUserByEmpCode/{empCode}", empCode).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
//					if (userResponse != null && userResponse.getData() != null) {
//						UserProfileVO user = userResponse.getData();
//						return travelApprovalRepo.findByIndiaHeadIdAndIndiaHeadStatus(user.getId(), 2)
//								.flatMap(approval -> {
//									return travelRequestRepo.findByTravelApprovalStatus(approval.getId())
//											.flatMap(savedRequest -> {
//												TravelHistoryVO travelReqVO = commonMapper
//														.mapFromTravelRequestBO(savedRequest);
//												travelReqVO.setStatus(mapToStatusEnum(savedRequest.getStatusId()));
//
//												return webClientBuilder.build().get()
//														.uri("/user/getUserById/{userId}", savedRequest.getUserId())
//														.retrieve().bodyToMono(UserResponse.class).map(empName -> {
//															if (empName != null && empName.getData() != null) {
//																String EmployeeName = empName.getData().getFirstName()
//																		+ " " + empName.getData().getLastName();
//																travelReqVO.setEmpName(EmployeeName);
//															}
//															return travelReqVO;
//														});
//											});
//								});
//					}
//					return Flux.empty();
//				});
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> approveTravelRequestsForManager(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: approveTravelRequestsForManager Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setManagerStatus(0);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> approveTravelRequestsForAccountHead(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: approveTravelRequestsForAccountHead Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setAccountHeadStatus(0);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> approveTravelRequestsForIndiaHead(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: approveTravelRequestsForIndiaHead Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setIndiaHeadStatus(0);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> approveTravelRequestsForHrHead(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: approveTravelRequestsForHrHead Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setHrHeadStatus(0);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> rejectTravelRequestsForManager(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: rejectTravelRequestsForManager Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setManagerStatus(1);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									TravelHistoryVO travelRequestVO = new TravelHistoryVO();
//									travelRequestVO.setId(updatedApprovalStatus.getId());
//									travelRequestVO.setMessage("Travel request rejected");
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> rejectTravelRequestsForAccountHead(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: rejectTravelRequestsForAccountHead Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setAccountHeadStatus(1);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									TravelHistoryVO travelRequestVO = new TravelHistoryVO();
//									travelRequestVO.setId(updatedApprovalStatus.getId());
//									travelRequestVO.setMessage("Travel request rejected");
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> rejectTravelRequestsForIndiaHead(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: rejectTravelRequestsForIndiaHead Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setIndiaHeadStatus(1);
//								travelRequest.setStatusId(1);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									TravelHistoryVO travelRequestVO = new TravelHistoryVO();
//									travelRequestVO.setId(updatedApprovalStatus.getId());
//									travelRequestVO.setMessage("Travel request rejected");
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> rejectTravelRequestsForHrHead(List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceImpl: rejectTravelRequestsForHrHead Started");
//
//		return Flux.fromIterable(travelRequests)
//				.flatMap(requests -> travelRequestRepo.findById(requests.getId()).flatMap(travelRequest -> {
//					return travelApprovalRepo.findById(travelRequest.getTravelApprovalStatus())
//							.flatMap(approvalStatus -> {
//								approvalStatus.setHrHeadStatus(1);
//								travelRequest.setStatusId(1);
//								return travelApprovalRepo.save(approvalStatus).flatMap(updatedApprovalStatus -> {
//									TravelHistoryVO travelRequestVO = new TravelHistoryVO();
//									travelRequestVO.setId(updatedApprovalStatus.getId());
//									travelRequestVO.setMessage("Travel request rejected");
//									return updateTravelRequestStatus(requests);
//								});
//							});
//				}));
//	}
//
//	public Mono<TravelHistoryVO> updateTravelRequestStatus(TravelHistoryVO travelRequestVO) {
//		return travelApprovalRepo.findById(travelRequestVO.getTravelApprovalStatus()).flatMap(approvalStatus -> {
//			int managerStatus = approvalStatus.getManagerStatus() != null ? approvalStatus.getManagerStatus() : 0;
//			int accountHeadStatus = approvalStatus.getAccountHeadStatus() != null
//					? approvalStatus.getAccountHeadStatus()
//					: 0;
//			int hrHeadStatus = approvalStatus.getHrHeadStatus() != null ? approvalStatus.getHrHeadStatus() : 0;
//			int indiaHeadStatus = approvalStatus.getIndiaHeadStatus() != null ? approvalStatus.getIndiaHeadStatus() : 0;
//
//			if (managerStatus == 0 && accountHeadStatus == 0 && hrHeadStatus == 0 && indiaHeadStatus == 0) {
//				
//				return travelRequestRepo.findById(travelRequestVO.getId()).flatMap(travelRequest -> {
//					travelRequest.setStatusId(0); 
//					travelRequest.setManagerComments(travelRequestVO.getManagerComments());
//					return travelRequestRepo.save(travelRequest).map(savedTravelRequest -> {
//						TravelHistoryVO updatedTravelRequestVO = commonMapper
//								.mapFromTravelRequestBO(savedTravelRequest);
//						updatedTravelRequestVO.setMessage("Travel request approved");
//						return updatedTravelRequestVO;
//					});
//				});
//			} else if (managerStatus == 1 || accountHeadStatus == 1 || hrHeadStatus == 1 || indiaHeadStatus == 1) {
//				return travelRequestRepo.findById(travelRequestVO.getId()).flatMap(travelRequest -> {
//					travelRequest.setStatusId(1); 
//					travelRequest.setManagerComments(travelRequestVO.getManagerComments());
//					return travelRequestRepo.save(travelRequest).map(savedTravelRequest -> {
//						TravelHistoryVO updatedTravelRequestVO = commonMapper
//								.mapFromTravelRequestBO(savedTravelRequest);
//						updatedTravelRequestVO.setMessage("Travel request Rejected");
//						return updatedTravelRequestVO;
//					});
//				});
//			}
//			return Mono.just(travelRequestVO);
//		});
//	}
//
//	@Override
//	public Flux<TravelHistoryVO> getTravelRequestsHistory(String empCode) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//	
////	public Flux<TravelRequestVO> getTravelRequestsHistory(String empCode) {
////	    LOGGER.info("TravelServiceImpl: getTravelRequestsHistory Started");
////
////	    return webClientBuilder.build()
////	        .get()
////	        .uri("/user/getUserByEmpCode/{empCode}", empCode)
////	        .retrieve()
////	        .bodyToMono(UserResponse.class)
////	        .flatMapMany(userResponse -> {
////	            if (userResponse != null && userResponse.getData() != null) {
////	                UserProfileVO user = userResponse.getData();
////
////	                return travelRequestRepo.findByUserId(user.getId())
////	                    .flatMap(travelRequest -> {
////	                        return Flux.fromIterable(travelRequest.getTravelApprovalStatus())
////	                            .flatMap(approvalStatusId -> {
////	                                return travelApprovalRepo.findById(approvalStatusId)
////	                                    .flatMap(status -> {
////	                                        return getTravelRequestVOWithApprover(travelRequest, status);
////	                                    });
////	                            });
////	                    })
////	                    .collectSortedList((request1, request2) -> Integer.compare(request1.getId(), request2.getId()))
////	                    .flatMapMany(Flux::fromIterable);
////	            } else {
////	                return Flux.empty();
////	            }
////	        });
////	}
////
////	private Mono<TravelRequestVO> getTravelRequestVOWithApprover(TravelRequest travelRequest, TravelApprovalStatus status) {
////	    TravelRequestVO travelReqVo = new TravelRequestVO();
////
////	    Integer approverId = null;
////	    Integer statusText = null;
////
////	    // Determine the role and approver ID
////	    if (status.getManagerId() != null) {
////	        approverId = status.getManagerId();
////	        statusText = status.getManagerStatus();
////	    } else if (status.getAccountHeadId() != null) {
////	        approverId = status.getAccountHeadId();
////	        statusText = status.getAccountHeadStatus();
////	    } else if (status.getHrHeadId() != null) {
////	        approverId = status.getHrHeadId();
////	        statusText = status.getHrHeadStatus();
////	    } else if (status.getIndiaHeadId() != null) {
////	        approverId = status.getIndiaHeadId();
////	        statusText = status.getIndiaHeadStatus();
////	    }
////
////	    return webClientBuilder.build()
////	        .get()
////	        .uri("/user/getUserById/{userId}", approverId)
////	        .retrieve()
////	        .bodyToMono(UserResponse.class)
////	        .map(empName -> {
////	            if (empName != null && empName.getData() != null) {
////	                String employeeName = empName.getData().getFirstName() + " " + empName.getData().getLastName();
////	                travelReqVo.setEmpName(employeeName);
////	            }
////
////	            travelReqVo.setFromDate(travelRequest.getFromDate());
////	            travelReqVo.setToDate(travelRequest.getToDate());
////	            travelReqVo.setNoOfDays(travelRequest.getNoOfDays());
////	            travelReqVo.setTravelModeName(travelRequest.getTravelModeName());
////	            travelReqVo.setTravelReasonName(travelRequest.getTravelReasonName());
////	            travelReqVo.setStatus(mapToStatusEnum(statusText));
////	            travelReqVo.setManagerComments(travelRequest.getManagerComments());
////
////	            return travelReqVo;
////	        });
////	}
//
//
//
//}