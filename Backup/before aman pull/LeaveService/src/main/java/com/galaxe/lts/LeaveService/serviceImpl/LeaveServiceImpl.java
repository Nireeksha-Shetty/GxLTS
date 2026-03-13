package com.galaxe.lts.LeaveService.serviceImpl;
//package com.lts.LeaveService.serviceImpl;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatusCode;
//import org.springframework.http.ResponseEntity;
//import org.springframework.stereotype.Service;
//import org.springframework.web.reactive.function.client.WebClient;
//
//import java.time.DayOfWeek;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//
//import com.lts.LeaveService.common.utils.Constants;
//import com.lts.LeaveService.domain.Leave;
//import com.lts.LeaveService.domain.LeaveApprovalStatus;
//import com.lts.LeaveService.domain.LeaveCategory;
//import com.lts.LeaveService.domain.LeaveType;
//import com.lts.LeaveService.domain.LeaveTypeLimits;
//import com.lts.LeaveService.domain.NegetiveLeaveConfig;
//import com.lts.LeaveService.enums.LeaveStatus;
//import com.lts.LeaveService.modal.LeaveCategoryVO;
//import com.lts.LeaveService.modal.LeaveTypeLimitsVO;
//import com.lts.LeaveService.modal.LeaveTypeVO;
//import com.lts.LeaveService.modal.LeaveVO;
//import com.lts.LeaveService.repository.LeaveApprovalStatusRepository;
//import com.lts.LeaveService.repository.LeaveCategoryRepository;
//import com.lts.LeaveService.repository.LeaveRepository;
//import com.lts.LeaveService.repository.LeaveTypeLimitsRepository;
//import com.lts.LeaveService.repository.LeaveTypeRepository;
//import com.lts.LeaveService.repository.NegetiveLeaveConfigRepository;
//import com.lts.LeaveService.responseModal.DelegateResponse;
//import com.lts.LeaveService.responseModal.DelegateVO;
//import com.lts.LeaveService.responseModal.HolidayResponse;
//import com.lts.LeaveService.responseModal.HolidayVO;
//import com.lts.LeaveService.responseModal.LeaveDeductionMessage;
//import com.lts.LeaveService.responseModal.RoleResponse;
//import com.lts.LeaveService.responseModal.RoleVO;
//import com.lts.LeaveService.responseModal.UserProfileVO;
//import com.lts.LeaveService.responseModal.UserResponse;
//import com.lts.LeaveService.service.LeaveService;
//import com.lts.LeaveService.utils.mapper.CommonMapper;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//import java.util.ArrayList;
//import java.util.Collections;
//import java.util.Comparator;
//import java.util.List;
//
//import org.apache.logging.log4j.LogManager;
//import org.apache.logging.log4j.Logger;
//
//@Service
//public class LeaveServiceImpl implements LeaveService {
//
//	static final Logger log = LogManager.getLogger(LeaveServiceImpl.class);
//
//	private final WebClient.Builder webClientBuilder;
//
//	@Autowired
//	public LeaveServiceImpl(WebClient.Builder webClientBuilder) {
//		this.webClientBuilder = webClientBuilder;
//	}
//
//	@Autowired
//	LeaveCategoryRepository leaveCategoryRepository;
//	
//	@Autowired
//	NegetiveLeaveConfigRepository negetiveLeaveConfigRepository;
//
//	@Autowired
//	LeaveTypeLimitsRepository leaveTypeLimitsRepository;
//
//	@Autowired
//	LeaveTypeRepository leaveTypeRepository;
//
//	@Autowired
//	LeaveRepository leaveRepository;
//
//	@Autowired
//	CommonMapper commonMapper;
//
//	public Flux<LeaveCategoryVO> getAllLeaveCategory() {
//		return leaveCategoryRepository.findAll().filter(leaveCategory -> leaveCategory.isEnabled())
//				.sort(Comparator.comparing(LeaveCategory::getId)).flatMap(leaveCategory -> {
//					LeaveCategoryVO leaveCategoryVO = commonMapper.mapLeaveCategoryFromBO(leaveCategory);
//					return Mono.just(leaveCategoryVO);
//				});
//	}
//
//	@Override
//	public Flux<LeaveTypeVO> getAllLeaveType() {
//		return leaveTypeRepository.findAll().filter(leaveType -> leaveType.isEnabled()).flatMap(leaveType -> {
//			Mono<LeaveCategory> leaveCategoryMono = leaveCategoryRepository.findById(leaveType.getFkLeaveCategoryId());
//
//			return leaveCategoryMono.map(leaveCategory -> {
//				LeaveTypeVO leaveTypeVO = commonMapper.mapLeaveTypeFromBO(leaveType);
//				leaveTypeVO.setLeaveCategory(leaveCategory.getLeaveCategory());
//				return leaveTypeVO;
//			});
//		}).sort(Comparator.comparing(LeaveTypeVO::getId));
//	}
//
//	@Override
//	public Flux<LeaveTypeVO> getSpecificLeaveType() {
//		return leaveTypeRepository.findAll().filter(leaveType -> leaveType.isEnabled())
//				.filter(leaveType -> leaveType.getFkLeaveCategoryId() == 1 || leaveType.getFkLeaveCategoryId() == 3)
//				.flatMap(leaveType -> {
//					Mono<LeaveCategory> leaveCategoryMono = leaveCategoryRepository
//							.findById(leaveType.getFkLeaveCategoryId());
//
//					return leaveCategoryMono.map(leaveCategory -> {
//						LeaveTypeVO leaveTypeVO = commonMapper.mapLeaveTypeFromBO(leaveType);
//						leaveTypeVO.setLeaveCategory(leaveCategory.getLeaveCategory());
//						return leaveTypeVO;
//					});
//				}).sort(Comparator.comparing(LeaveTypeVO::getId));
//	}
//
//	@Override
//	public Flux<LeaveTypeLimitsVO> getAllLeaveTypeLimit() {
//		return leaveTypeLimitsRepository.findAll().filter(leaveTypeLimt -> leaveTypeLimt.isEnabled())
//				.flatMap(leaveTypeLimt -> {
//					Mono<LeaveType> leaveTypeMono = leaveTypeRepository.findById(leaveTypeLimt.getLeaveTypeId());
//
//					return leaveTypeMono.map(leaveType -> {
//						LeaveTypeLimitsVO leaveTypeLimitsVO = commonMapper.mapLeaveTypeLimitFromBO(leaveTypeLimt);
//						leaveTypeLimitsVO.setLeaveType(leaveType.getLeaveType());
//						return leaveTypeLimitsVO;
//					});
//				}).sort(Comparator.comparing(LeaveTypeLimitsVO::getId));
//	}
//
//	@Override
//	public Flux<LeaveTypeVO> getAllLeaveTypeByCategory(Integer categoryId) {
//
//		return leaveTypeRepository.findByFkLeaveCategoryId(categoryId).filter(leaveType -> leaveType.isEnabled())
//				.sort(Comparator.comparing(LeaveType::getId)).flatMap(leaveType -> {
//					LeaveTypeVO leaveTypeVO = commonMapper.mapLeaveTypeFromBO(leaveType);
//					return Mono.just(leaveTypeVO);
//				});
//	}
//
////	@Override
////	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
////		String username = leaveVO.getUsername();
////
////		return webClientBuilder.build().get().uri("http://localhost:8081/user/getUserByName/" + username).retrieve()
////				.bodyToMono(UserResponse.class).flatMap(response -> {
////					if (response != null && response.getData() != null) {
////						UserProfileVO user = response.getData();
////						String empLocation = user.getLocation();
////						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(),
////								leaveVO.getToDate()).flatMap(excludedDays -> {
////									long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(),
////											leaveVO.getToDate(), excludedDays);
////									leaveVO.setUserId(user.getId());
////									leaveVO.setMessage("Leave added successfully");
////									leaveVO.setStatus(0);
////									leaveVO.setNoOfDays((int) noOfWorkingDays);
////									Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////
////									leaveBO.setCreatedBy(leaveVO.getUsername());
////									leaveBO.setCreationDate(LocalDateTime.now());
////									leaveBO.setLastModifiedBy(leaveVO.getUsername());
////									leaveBO.setLastModifiedDate(LocalDateTime.now());
////									return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
////										return webClientBuilder.build().get()
////												.uri("http://localhost:8081/user/deductEmployeeLeaveBalance/"
////														+ user.getId() + "/" + leaveVO.getLeaveTypeId())
////												.retrieve().toBodilessEntity().then(Mono.just(leaveVO));
////									}).doOnError(error -> {
////										System.err.println("Error while saving leaveVO: " + error.getMessage());
////									});
////								});
////					} else {
////						return Mono.just(leaveVO);
////					}
////				});
////	}
//
////	@Override
////	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
////		String username = leaveVO.getUsername();
////
////		return webClientBuilder.build().get().uri("http://localhost:8081/user/getUserByName/" + username).retrieve()
////				.bodyToMono(UserResponse.class).flatMap(response -> {
////					if (response != null && response.getData() != null) {
////						UserProfileVO user = response.getData();
////						String empLocation = user.getLocation();
////						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(),
////								leaveVO.getToDate()).flatMap(excludedDays -> {
////									long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(),
////											leaveVO.getToDate(), excludedDays);
////									leaveVO.setUserId(user.getId());
////									leaveVO.setMessage("Leave added successfully");
////									leaveVO.setStatus(0);
////									leaveVO.setNoOfDays((int) noOfWorkingDays);
////									Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////
////									leaveBO.setCreatedBy(leaveVO.getUsername());
////									leaveBO.setCreationDate(LocalDateTime.now());
////									leaveBO.setLastModifiedBy(leaveVO.getUsername());
////									leaveBO.setLastModifiedDate(LocalDateTime.now());
////									return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
////										return webClientBuilder.build().get()
////												.uri("http://localhost:8081/user/deductEmployeeLeaveBalance/"
////														+ user.getId() + "/" + leaveVO.getLeaveTypeId())
////												.retrieve().toBodilessEntity().then(Mono.just(leaveVO));
////									}).doOnError(error -> {
////										System.err.println("Error while saving leaveVO: " + error.getMessage());
////									});
////								});
////					} else {
////						return Mono.just(leaveVO);
////					}
////				});
////	}
//
////	@Override
////	public Mono<LeaveCategoryVO> editLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName) {
////		return leaveCategoryRepository.findById(leaveCategoryVO.getId()).flatMap(existingCategory -> {
////			if (existingCategory == null) {
////				leaveCategoryVO.setMessage("Leave category does not exist");
////				return Mono.just(leaveCategoryVO);
////			} else {
////				LeaveCategory leaveCategory = existingCategory;
////				leaveCategory.setLeaveCategory(leaveCategoryVO.getLeaveCategory());
////				leaveCategory.setLeaveCategoryDescription(leaveCategoryVO.getLeaveCategoryDescription());
////				leaveCategory.setLastModifiedBy(userName);
////				leaveCategory.setLastModifiedDate(LocalDateTime.now());
////
////				return leaveCategoryRepository.save(leaveCategory).map(savedLeaveCategory -> {
////					leaveCategoryVO.setMessage("Leave category updated successfully");
////					return leaveCategoryVO;
////				});
////			}
////		}).switchIfEmpty(Mono.defer(() -> {
////			leaveCategoryVO.setMessage("Leave category does not exist");
////			return Mono.just(leaveCategoryVO);
////		}));
////	}
//
//	@Override
//	public Mono<LeaveCategoryVO> editLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName) {
//		return leaveCategoryRepository.findByLeaveCategory(leaveCategoryVO.getLeaveCategory())
//				.filter(existingCategory -> !existingCategory.getId().equals(leaveCategoryVO.getId())).collectList()
//				.flatMap(existingCategories -> {
//					if (!existingCategories.isEmpty()) {
//						leaveCategoryVO.setMessage("Leave category with the same name already exists");
//						return Mono.just(leaveCategoryVO);
//					} else {
//						return leaveCategoryRepository.findById(leaveCategoryVO.getId()).flatMap(existingCategory -> {
//							if (existingCategory == null) {
//								leaveCategoryVO.setMessage("Leave category does not exist");
//								return Mono.just(leaveCategoryVO);
//							} else {
//								LeaveCategory leaveCategory = existingCategory;
//								leaveCategory.setLeaveCategory(leaveCategoryVO.getLeaveCategory());
//								leaveCategory
//										.setLeaveCategoryDescription(leaveCategoryVO.getLeaveCategoryDescription());
//								leaveCategory.setLastModifiedBy(userName);
//								leaveCategory.setLastModifiedDate(LocalDateTime.now());
//
//								return leaveCategoryRepository.save(leaveCategory).map(savedLeaveCategory -> {
//									leaveCategoryVO.setMessage("Leave category updated successfully");
//									return leaveCategoryVO;
//								});
//							}
//						});
//					}
//				});
//	}
//
//	@Override
//	public Mono<LeaveTypeVO> editLeaveType(LeaveTypeVO leaveTypeVO, String userName) {
//		return leaveTypeRepository.findByLeaveType(leaveTypeVO.getLeaveType())
//				.filter(existingCategory -> !existingCategory.getId().equals(leaveTypeVO.getId())).collectList()
//				.flatMap(existingCategories -> {
//					if (!existingCategories.isEmpty()) {
//						leaveTypeVO.setMessage("Leave type with the same name already exists");
//						return Mono.just(leaveTypeVO);
//					} else {
//						return leaveTypeRepository.findById(leaveTypeVO.getId()).flatMap(existingType -> {
//							if (existingType == null) {
//								leaveTypeVO.setMessage("Leave type does not exist");
//								return Mono.just(leaveTypeVO);
//							} else {
//								LeaveType leaveType = existingType;
//								leaveType.setLeaveType(leaveTypeVO.getLeaveType());
//								leaveType.setLeaveTypeDescription(leaveTypeVO.getLeaveTypeDescription());
//								leaveType.setLastModifiedBy(userName);
//								leaveType.setLastModifiedDate(LocalDateTime.now());
//
//								return leaveTypeRepository.save(leaveType).map(savedLeaveType -> {
//									leaveTypeVO.setMessage("Leave type updated successfully");
//									return leaveTypeVO;
//								});
//							}
//						}).switchIfEmpty(Mono.defer(() -> {
//							leaveTypeVO.setMessage("Leave type does not exist");
//							return Mono.just(leaveTypeVO);
//						}));
//					}
//				});
//	}
//
//	@Override
//	public Mono<LeaveCategoryVO> createLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName) {
//		return leaveCategoryRepository.findByLeaveCategory(leaveCategoryVO.getLeaveCategory()).hasElements()
//				.flatMap(exists -> {
//					if (exists) {
//						leaveCategoryVO.setMessage("Leave category already exists");
//						return Mono.just(leaveCategoryVO);
//					} else {
//						LeaveCategory leaveCategory = commonMapper.mapLeaveCategoryFromVO(leaveCategoryVO);
//						leaveCategory.setEnabled(true);
//						leaveCategory.setCreatedBy(userName);
//						leaveCategory.setCreationDate(LocalDateTime.now());
//						leaveCategory.setLastModifiedBy(userName);
//						leaveCategory.setLastModifiedDate(LocalDateTime.now());
//
//						return leaveCategoryRepository.save(leaveCategory).map(savedLeaveCategory -> {
//							leaveCategoryVO.setMessage("Leave category created successfully");
//							return leaveCategoryVO;
//						});
//					}
//				});
//	}
//
//	@Override
//	public Mono<LeaveTypeVO> createLeaveType(LeaveTypeVO leaveTypeVO, String userName) {
//		return leaveTypeRepository
//				.findByFkLeaveCategoryIdAndLeaveType(leaveTypeVO.getFkLeaveCategoryId(), leaveTypeVO.getLeaveType())
//				.hasElements().flatMap(exists -> {
//					if (exists) {
//						leaveTypeVO.setMessage("Leave type already exists");
//						return Mono.just(leaveTypeVO);
//					} else {
//						LeaveType leaveType = commonMapper.mapLeaveTypeFromVO(leaveTypeVO);
//						leaveType.setEnabled(true);
//						leaveType.setCreatedBy(userName);
//						leaveType.setCreationDate(LocalDateTime.now());
//						leaveType.setLastModifiedBy(userName);
//						leaveType.setLastModifiedDate(LocalDateTime.now());
//
//						return leaveTypeRepository.save(leaveType).flatMap(savedLeaveType -> {
//							if (savedLeaveType.getFkLeaveCategoryId() == 2) {
//								LeaveTypeLimits leaveTypeLimits = new LeaveTypeLimits();
//								leaveTypeLimits.setLeaveTypeId(savedLeaveType.getId());
//								leaveTypeLimits.setAllocation(0);
//								leaveTypeLimits.setEnabled(true);
//								leaveTypeLimits.setCreatedBy(userName);
//								leaveTypeLimits.setCreationDate(LocalDateTime.now());
//								leaveTypeLimits.setLastModifiedBy(userName);
//								leaveTypeLimits.setLastModifiedDate(LocalDateTime.now());
//								return leaveTypeLimitsRepository.save(leaveTypeLimits).map(savedLeaveTypeLimits -> {
//									leaveTypeVO.setMessage("Leave type created successfully");
//									return leaveTypeVO;
//								});
//							} else {
//								leaveTypeVO.setMessage("Leave type created successfully");
//								return Mono.just(leaveTypeVO);
//							}
//
//						});
//					}
//				});
//	}
//
//	@Override
//	public Mono<LeaveCategoryVO> deleteLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName) {
//		return leaveCategoryRepository.findById(leaveCategoryVO.getId()).flatMap(existingCategory -> {
//			if (existingCategory == null) {
//				leaveCategoryVO.setMessage("Leave category does not exist");
//				return Mono.just(leaveCategoryVO);
//			} else {
//				LeaveCategory leaveCategory = existingCategory;
//				leaveCategory.setEnabled(false);
//				leaveCategory.setLastModifiedBy(userName);
//				leaveCategory.setLastModifiedDate(LocalDateTime.now());
//
//				return leaveTypeRepository.findByFkLeaveCategoryId(leaveCategory.getId()).flatMap(leaveType -> {
//					leaveType.setEnabled(false);
//					return leaveTypeRepository.save(leaveType);
//				}).then(leaveCategoryRepository.save(leaveCategory)).map(savedLeaveCategory -> {
//					leaveCategoryVO.setMessage("Leave category disabled successfully");
//					return leaveCategoryVO;
//				});
//			}
//		}).switchIfEmpty(Mono.defer(() -> {
//			leaveCategoryVO.setMessage("Leave category does not exist");
//			return Mono.just(leaveCategoryVO);
//		}));
//	}
//
//	@Override
//	public Mono<LeaveTypeVO> deleteLeaveType(LeaveTypeVO leaveTypeVO, String userName) {
//		return leaveTypeRepository.findById(leaveTypeVO.getId()).flatMap(existingType -> {
//			if (existingType == null) {
//				leaveTypeVO.setMessage("Leave type does not exist");
//				return Mono.just(leaveTypeVO);
//			} else {
//				LeaveType leaveType = existingType;
//				leaveType.setEnabled(false);
//				leaveType.setLastModifiedBy(userName);
//				leaveType.setLastModifiedDate(LocalDateTime.now());
//
//				return leaveTypeRepository.save(leaveType).map(savedLeaveType -> {
//					leaveTypeVO.setMessage("Leave type disabled successfully");
//					return leaveTypeVO;
//				});
//			}
//		}).switchIfEmpty(Mono.defer(() -> {
//			leaveTypeVO.setMessage("Leave type does not exist");
//			return Mono.just(leaveTypeVO);
//		}));
//	}
//
//	@Override
//	public Mono<LeaveTypeLimitsVO> updateLeaveTypeLimitBasedOnLeaveTypeId(LeaveTypeLimitsVO leaveTypeLimitsVO,
//			String userName) {
//		return leaveTypeRepository.findById(leaveTypeLimitsVO.getLeaveTypeId()).flatMap(leaveType -> {
//			return leaveTypeLimitsRepository.findById(leaveTypeLimitsVO.getId()).flatMap(leaveTypeLimit -> {
//				leaveTypeLimit.setAllocation(leaveTypeLimitsVO.getAllocation());
//				leaveTypeLimit.setLastModifiedDate(LocalDateTime.now());
//				leaveTypeLimit.setLastModifiedBy(userName);
//				return leaveTypeLimitsRepository.save(leaveTypeLimit).map(savedLeaveTypeLimit -> {
//					leaveTypeLimitsVO.setMessage("Leave type limit updated successfully");
//					return leaveTypeLimitsVO;
//				});
//			}).switchIfEmpty(Mono.defer(() -> {
//				leaveTypeLimitsVO.setMessage("Id doesnot exists");
//				return Mono.just(leaveTypeLimitsVO);
//			}));
//		}).switchIfEmpty(Mono.defer(() -> {
//			leaveTypeLimitsVO.setMessage("Leave type does not exist");
//			return Mono.just(leaveTypeLimitsVO);
//		}));
//	}
//
////	@Override
////	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
////		String username = leaveVO.getUsername();
////
////		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + username)
////				.retrieve().bodyToMono(UserResponse.class).flatMap(response -> {
////					if (response != null && response.getData() != null) {
////						UserProfileVO user = response.getData();
////						Mono<LeaveType> leaveType = leaveTypeRepository.findById(leaveVO.getLeaveTypeId());
////						return leaveType.flatMap(a -> {
////							if (a != null && a.getFkLeaveCategoryId() != null) {
////								if (a.getFkLeaveCategoryId() == 1 || a.getFkLeaveCategoryId() == 3) {
////									return addGeneralAndCompOffLeave(leaveVO, user);
////								} else {
////									return addSpecialLeave(leaveVO, user);
////								}
////							} else {
////								leaveVO.setMessage("leaveType or leaveCategory doesn't exist");
////								return Mono.just(leaveVO);
////							}
////						}).switchIfEmpty(Mono.defer(() -> {
////							leaveVO.setMessage("leaveType not found");
////							return Mono.just(leaveVO);
////						}));
////					} else {
////						leaveVO.setMessage("user doesn't exist");
////						return Mono.just(leaveVO);
////					}
////				});
////	}
//	
////	@Override
////	public Mono<LeaveVO> addNegetiveLeave(LeaveVO leaveVO, String role) {
////		String username = leaveVO.getUsername();
////
////		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + username)
////				.retrieve().bodyToMono(UserResponse.class).flatMap(response -> {
////					if (response != null && response.getData() != null) {
////						UserProfileVO user = response.getData();
////						Mono<LeaveType> leaveType = leaveTypeRepository.findById(leaveVO.getLeaveTypeId());
////						return leaveType.flatMap(a -> {
////							if (a != null && a.getFkLeaveCategoryId() != null) {
////								   String empLocation = user.getLocation();
////								   Mono<RoleVO> roleMono = webClientBuilder.build()
////					                        .get()
////					                        .uri(Constants.USER_SERVICE_URL + "role/getRoleByRoleName/" + role)
////					                        .retrieve()
////					                        .bodyToMono(RoleResponse.class)
////					                        .flatMap(response1 -> Mono.justOrEmpty(response1.getData()));
////								   NegetiveLeaveConfig NegetiveLeaveConfig =  negetiveLeaveConfigRepository.findByFkLeaveIdAndFkRoleId(leaveVO.getLeaveTypeId(), roleMono.getId());
////								   
////								   
////								    return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(), leaveVO.getToDate())
////								            .flatMap(excludedDays -> {
////								                long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(), leaveVO.getToDate(), excludedDays);
////								                if(noOfWorkingDays> NegetiveLeaveConfig.getNegativeAllowed()) {
////								                    leaveVO.setMessage("negetive limit exceeded");
////								                }
////								                else {
////								                	
////								                	System.out.println(noOfWorkingDays);
////									                return webClientBuilder.build()
////									                        .get()
////									                        .uri(Constants.USER_SERVICE_URL + "user/deductEmployeeLeaveBalance/" + user.getId() + "/"
////									                                + leaveVO.getLeaveTypeId() + "/" + (int) noOfWorkingDays)
////									                        .retrieve()
////									                        .bodyToMono(LeaveDeductionMessage.class)
////									                        .flatMap(leaveBalanceResult -> {
////									                            if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult.getMessage())) {
////									                                leaveVO.setMessage("Insufficient leave balance to apply this leave");
////									                                return Mono.just(leaveVO);
////									                            } else {
////									                                // There's sufficient leave balance, proceed with the following logic
////									                                leaveVO.setUserId(user.getId());
////									                                leaveVO.setMessage("Leave added successfully");
////									                                leaveVO.setStatus(0);
////									                                leaveVO.setNoOfDays((int) noOfWorkingDays);
////
////									                                return webClientBuilder.build()
////									                                        .get()
////									                                        .uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-active-delegate-by-approver-id/" + leaveVO.getApproverId())
////									                                        .retrieve()
////									                                        .bodyToMono(DelegateResponse.class)
////									                                        .flatMap(delegateVOs -> {
////									                                            List<DelegateVO> delegateVOList = delegateVOs.getData();
////
////									                                            if (!delegateVOList.isEmpty()) {
////									                                                boolean overlap = false;
////									                                                for (DelegateVO delegateVO : delegateVOList) {
////									                                                    LocalDate leaveFromDate = delegateVO.getFromDate();
////									                                                    LocalDate leaveToDate = delegateVO.getToDate();
////									                                                    if (!(leaveToDate.isBefore(leaveVO.getFromDate()) || leaveFromDate.isAfter(leaveVO.getToDate()))) {
////									                                                        overlap = true;
////									                                                        leaveVO.setApproverStatus(2);
////									                                                        leaveVO.setDelegateId(delegateVO.getDelegateId());
////									                                                        break;
////									                                                    }
////									                                                }
////									                                                if (!overlap) {
////									                                                    leaveVO.setApproverStatus(0);
////									                                                }
////									                                            } else {
////									                                                leaveVO.setApproverStatus(0);
////									                                            }
////
////									                                            Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////									                                            leaveBO.setCreatedBy(leaveVO.getUsername());
////									                                            leaveBO.setCreationDate(LocalDateTime.now());
////									                                            leaveBO.setLastModifiedBy(leaveVO.getUsername());
////									                                            leaveBO.setLastModifiedDate(LocalDateTime.now());
////
////									                                            // Save leave to the repository first
////									                                            return leaveRepository.save(leaveBO).map(savedLeave -> leaveVO);
////									                                        });
////									                            }
////									                        });
////									            });
////								                }
////								                
////							} else {
////								leaveVO.setMessage("leaveType or leaveCategory doesn't exist");
////								return Mono.just(leaveVO);
////							}
////						}).switchIfEmpty(Mono.defer(() -> {
////							leaveVO.setMessage("leaveType not found");
////							return Mono.just(leaveVO);
////						}));
////					} else {
////						leaveVO.setMessage("user doesn't exist");
////						return Mono.just(leaveVO);
////					}
////				});
////	}
//	
//	
//
//	@Override
//	public Mono<LeaveVO> addNegetiveLeave(LeaveVO leaveVO, String role) {
//	    System.out.println("Entered");
//	    return getUser(leaveVO.getUsername())
//	        .doOnNext(user -> System.out.println(user.getFirstName()))
//	        .flatMap(user -> {
//	            System.out.println(leaveVO.getLeaveTypeId());
//	            Mono<LeaveType> leaveType = leaveTypeRepository.findById(leaveVO.getLeaveTypeId());
//	            return leaveType.flatMap(leaveTypeEntity -> {
//	                System.out.println(leaveTypeEntity.getLeaveType());
//	                if (leaveTypeEntity.getFkLeaveCategoryId() != null) {
//	                    Mono<RoleVO> roleMono = getRoleByName(role);
//	                    return roleMono.flatMap(roleVO -> {
//	                        System.out.println(roleVO.getRoleName());
//	                      
//	                        Mono<Long> excludedDays = fetchHolidaysAndCalculateExcludedDays(user.getLocation(), leaveVO.getFromDate(), leaveVO.getToDate());
//	                        return excludedDays.flatMap(excludedDayCount -> {
//	                            long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(), leaveVO.getToDate(), excludedDayCount);
//	                            return deductEmployeeNegetiveLeaveBalance(user.getId(), leaveVO.getLeaveTypeId(), roleVO.getId() ,(int) noOfWorkingDays)
//	                            		.doOnNext(a-> System.out.println(a))
//	                                .flatMap(leaveBalanceResult -> {
//	                                    if ("Insufficient negetive leave balance to apply this leave".equals(leaveBalanceResult.getMessage())) {
//	                                        leaveVO.setMessage("Insufficient negetive leave balance to apply this leave");
//	                                        return Mono.just(leaveVO);
//	                                    } else {
//	                                        return getAllActiveDelegates(leaveVO.getApproverId())
//	                                            .flatMap(delegateVOs -> {
//	                                                List<DelegateVO> delegateVOList = delegateVOs.getData();
//	                                                if (!delegateVOList.isEmpty()) {
//	                                                    boolean overlap = false;
//	                                                    for (DelegateVO delegateVO : delegateVOList) {
//	                                                        LocalDate leaveFromDate = delegateVO.getFromDate();
//	                                                        LocalDate leaveToDate = delegateVO.getToDate();
//	                                                        if (!(leaveToDate.isBefore(leaveVO.getFromDate()) || leaveFromDate.isAfter(leaveVO.getToDate()))) {
//	                                                            overlap = true;
//	                                                            leaveVO.setApproverStatus(2);
//	                                                            leaveVO.setDelegateId(delegateVO.getDelegateId());
//	                                                            break;
//	                                                        }
//	                                                    }
//	                                                    if (!overlap) {
//	                                                        leaveVO.setApproverStatus(0);
//	                                                    }
//	                                                } else {
//	                                                    leaveVO.setApproverStatus(0);
//	                                                }
//
//	                                                Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
//	                                                leaveBO.setCreatedBy(leaveVO.getUsername());
//	                                                leaveBO.setCreationDate(LocalDateTime.now());
//	                                                leaveBO.setLastModifiedBy(leaveVO.getUsername());
//	                                                leaveBO.setLastModifiedDate(LocalDateTime.now());
//
//	                                                return leaveRepository.save(leaveBO)
//	                                                    .map(savedLeave -> {
//	                                                        leaveVO.setMessage("Leave applied successfully");
//	                                                        return leaveVO;
//	                                                    });
//	                                            });
//	                                    }
//	                                });
//	                        });
//	                    });
//	                } else {
//	                    leaveVO.setMessage("leaveType or leaveCategory doesn't exist");
//	                    return Mono.just(leaveVO);
//	                }
//	            }).switchIfEmpty(Mono.just(leaveVO));
//	        }).switchIfEmpty(Mono.just(leaveVO));
//	}
//
//
//
//
//	
//	
//	private Mono<UserProfileVO> getUser(String username) {
//	    return webClientBuilder.build()
//	            .get()
//	            .uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + username)
//	            .retrieve()
//	            .bodyToMono(UserResponse.class)
//	            .flatMap(response -> {
//	                if (response != null && response.getData() != null) {
//	                    return Mono.just(response.getData());
//	                } else {
//	                    return Mono.empty();
//	                }
//	            });
//	}
//
//	private Mono<RoleVO> getRoleByName(String roleName) {
//		System.out.println("oo"+ roleName);
//	    return webClientBuilder.build()
//	            .get()
//	            .uri(Constants.USER_SERVICE_URL + "role/getRoleByName/"+ roleName)
//	            .retrieve()
//	            .bodyToMono(RoleResponse.class)
//	            .flatMap(response -> {
//	                if (response != null && response.getData() != null) {
//	                    return Mono.just(response.getData());
//	                } else {
//	                    return Mono.empty();
//	                }
//	            });
//	}
//	
//	private Mono<LeaveDeductionMessage> deductEmployeeNegetiveLeaveBalance(int userId, int leaveTypeId, int roleId, int noOfWorkingDays) {
//		
//	    return webClientBuilder.build()
//	            .get()
//	            .uri(Constants.USER_SERVICE_URL + "user/DeductEmployeeNegetiveLeaveBalance/" + userId + "/" + leaveTypeId + "/"+ roleId + "/" + noOfWorkingDays)
//	            .retrieve()
//	            .bodyToMono(LeaveDeductionMessage.class); 
//	}
//	
//	private Mono<DelegateResponse> getAllActiveDelegates(int approverId) {
//	    return webClientBuilder.build()
//	            .get()
//	            .uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-active-delegate-by-approver-id/" + approverId)
//	            .retrieve()
//	            .bodyToMono(DelegateResponse.class);
//	}
//
////	private Mono<LeaveVO> addSpecialLeave(LeaveVO leaveVO, UserProfileVO user) {
////	    return leaveRepository.findByUserIdAndLeaveTypeId(leaveVO.getLeaveTypeId(), user.getId())
////	        .collectList()
////	        .flatMap(existingLeaves -> {
////	            if (!existingLeaves.isEmpty()) {
////	            	
////	            	System.out.println("ennen");
////	                leaveVO.setMessage("You have already taken this leave");
////	                return Mono.just(leaveVO);
////	                
////	            } else {
////	            	
////	            	System.out.println("kkkkk");
////	                String empLocation = user.getLocation();
////	                return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(), leaveVO.getToDate())
////	                    .flatMap(excludedDays -> {
////	                        long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(), leaveVO.getToDate(), excludedDays);
////
////	                        Mono<LeaveTypeLimits> leaveLimit = leaveTypeLimitsRepository.findByLeaveTypeId(leaveVO.getLeaveTypeId());
////	                        return leaveLimit.flatMap(a -> {
////	                            int allocated = a.getAllocation();
////	                            if (noOfWorkingDays > allocated) {
////	                                leaveVO.setMessage("Duration is greater than the duration allowed");
////	                                return Mono.just(leaveVO);
////	                            } else {
////	                                leaveVO.setUserId(user.getId());
////	                                leaveVO.setMessage("Leave added successfully");
////	                                leaveVO.setStatus(0);
////	                                leaveVO.setNoOfDays((int) noOfWorkingDays);
////
////	                                return webClientBuilder.build()
////	                                    .get()
////	                                    .uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-active-delegate-by-approver-id/" + leaveVO.getApproverId())
////	                                    .retrieve()
////	                                    .bodyToMono(DelegateResponse.class)
////	                                    .flatMap(delegateVOs -> {
////	                                        List<DelegateVO> delegateVOList = delegateVOs.getData();
////
////	                                        if (!delegateVOList.isEmpty()) {
////	                                            boolean overlap = false;
////	                                            for (DelegateVO delegateVO : delegateVOList) {
////	                                                LocalDate leaveFromDate = delegateVO.getFromDate();
////	                                                LocalDate leaveToDate = delegateVO.getToDate();
////	                                                if (!(leaveToDate.isBefore(leaveVO.getFromDate()) || leaveFromDate.isAfter(leaveVO.getToDate()))) {
////	                                                    overlap = true;
////	                                                    leaveVO.setApproverStatus(2);
////	                                                    leaveVO.setDelegateId(delegateVO.getDelegateId());
////	                                                    break;
////	                                                }
////	                                            }
////	                                            if (!overlap) {
////	                                                leaveVO.setApproverStatus(0);
////	                                            }
////	                                        } else {
////	                                            leaveVO.setApproverStatus(0);
////	                                        }
////
////	                                        Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////	                                        leaveBO.setCreatedBy(leaveVO.getUsername());
////	                                        leaveBO.setCreationDate(LocalDateTime.now());
////	                                        leaveBO.setLastModifiedBy(leaveVO.getUsername());
////	                                        leaveBO.setLastModifiedDate(LocalDateTime.now());
////
////	                                        // Save leave to the repository first
////	                                        return leaveRepository.save(leaveBO)
////	                                            .map(savedLeave -> {
////	                                                leaveVO.setMessage("Leave added successfully");
////	                                                return leaveVO;
////	                                            });
////	                                    });
////	                            }
////	                        });
////	                    })
////	                    .switchIfEmpty(Mono.defer(() -> {
////	                        leaveVO.setMessage("Leave limit not found");
////	                        return Mono.just(leaveVO);
////	                    }));
////	                
////	            }
////	        });
////	}
//
//	
//	private Mono<LeaveVO> addSpecialLeave(LeaveVO leaveVO, UserProfileVO user) {
//	    return leaveRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveVO.getLeaveTypeId())
//	    		.doOnNext(result -> {
//	                System.out.println("Result of findByUserIdAndLeaveTypeId 111: " + result);
//	            })
//	        .collectList()
//	        .doOnNext(result -> {
//	            System.out.println("Result of findByUserIdAndLeaveTypeId: " + result);
//	        })
//	        .flatMap(existingLeaves -> {
//	        	System.out.println(existingLeaves);
//	            if (!existingLeaves.isEmpty()) {
//	            	System.out.println("entered");
//	                // Existing leave records found
//	                leaveVO.setMessage("You have already taken this leave");
//	                return Mono.just(leaveVO);
//	            } else {
//	            	System.out.println("entereda");
//		            // Everything inside switchIfEmpty
//		            System.out.println("kkkkk");
//		            String empLocation = user.getLocation();
//		            return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(), leaveVO.getToDate())
//		                .flatMap(excludedDays -> {
//		                    long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(), leaveVO.getToDate(), excludedDays);
//
//		                    Mono<LeaveTypeLimits> leaveLimit = leaveTypeLimitsRepository.findByLeaveTypeId(leaveVO.getLeaveTypeId());
//		                    return leaveLimit.flatMap(a -> {
//		                        int allocated = a.getAllocation();
//		                        if (noOfWorkingDays > allocated) {
//		                            leaveVO.setMessage("Duration is greater than the duration allowed");
//		                            return Mono.just(leaveVO);
//		                        } else {
//		                            leaveVO.setUserId(user.getId());
//		                            leaveVO.setMessage("Leave added successfully");
//		                            leaveVO.setStatus(0);
//		                            leaveVO.setNoOfDays((int) noOfWorkingDays);
//
//		                            return webClientBuilder.build()
//		                                .get()
//		                                .uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-active-delegate-by-approver-id/" + leaveVO.getApproverId())
//		                                .retrieve()
//		                                .bodyToMono(DelegateResponse.class)
//		                                .flatMap(delegateVOs -> {
//		                                    List<DelegateVO> delegateVOList = delegateVOs.getData();
//
//		                                    if (!delegateVOList.isEmpty()) {
//		                                        boolean overlap = false;
//		                                        for (DelegateVO delegateVO : delegateVOList) {
//		                                            LocalDate leaveFromDate = delegateVO.getFromDate();
//		                                            LocalDate leaveToDate = delegateVO.getToDate();
//		                                            if (!(leaveToDate.isBefore(leaveVO.getFromDate()) || leaveFromDate.isAfter(leaveVO.getToDate()))) {
//		                                                overlap = true;
//		                                                leaveVO.setApproverStatus(2);
//		                                                leaveVO.setDelegateId(delegateVO.getDelegateId());
//		                                                break;
//		                                            }
//		                                        }
//		                                        if (!overlap) {
//		                                            leaveVO.setApproverStatus(0);
//		                                        }
//		                                    } else {
//		                                        leaveVO.setApproverStatus(0);
//		                                    }
//
//		                                    Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
//		                                    leaveBO.setCreatedBy(leaveVO.getUsername());
//		                                    leaveBO.setCreationDate(LocalDateTime.now());
//		                                    leaveBO.setLastModifiedBy(leaveVO.getUsername());
//		                                    leaveBO.setLastModifiedDate(LocalDateTime.now());
//
//		                                    // Save leave to the repository first
//		                                    return leaveRepository.save(leaveBO)
//		                                        .map(savedLeave -> leaveVO);
//		                                });
//		                        }
//		                    });
//		                });
//	            }
//	        });
//	}
//
//
////	private Mono<LeaveVO> addGeneralAndCompOffLeave(LeaveVO leaveVO, UserProfileVO user) {
////	    String empLocation = user.getLocation();
////
////	    return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(), leaveVO.getToDate())
////	        .flatMap(excludedDays -> {
////	            long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(), leaveVO.getToDate(), excludedDays);
////	            return webClientBuilder.build()
////	                .get()
////	                .uri(Constants.USER_SERVICE_URL + "user/deductEmployeeLeaveBalance/" + user.getId() + "/"
////	                        + leaveVO.getLeaveTypeId() + "/" + (int) noOfWorkingDays)
////	                .retrieve()
////	                .bodyToMono(LeaveDeductionMessage.class)
////	                .doOnNext(a -> System.out.println(a))
////	                .flatMap(leaveBalanceResult -> {
////	                    if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult.getMessage())) {
////	                        leaveVO.setMessage("Insufficient leave balance to apply this leave");
////	                        return Mono.just(leaveVO);
////	                    } else {
////	                    	
////
////	    					if (leaveVO.getAccountHeadId() != null) {
////		                    	LeaveApprovalStatus LeaveApprovalStatus = new LeaveApprovalStatus();
////
////	    						LeaveApprovalStatus.setFkAccountHeadId(leaveVO.getAccountHeadId());
////	    						LeaveApprovalStatus.setAccountHeadStatus(0);
////	    						LeaveApprovalStatus.setCreatedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setCreationDate(LocalDateTime.now());
////	    						LeaveApprovalStatus.setLastModifiedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setLastModifiedDate(LocalDateTime.now());
////	    					}
////	    					if (leaveVO.getIndiaHeadId() != null) {
////		                    	LeaveApprovalStatus LeaveApprovalStatus = new LeaveApprovalStatus();
////
////	    						LeaveApprovalStatus.setFkIndiaHeadId(leaveVO.getIndiaHeadId());
////	    						LeaveApprovalStatus.setIndiaHeadStatus(0);
////	    						LeaveApprovalStatus.setCreatedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setCreationDate(LocalDateTime.now());
////	    						LeaveApprovalStatus.setLastModifiedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setLastModifiedDate(LocalDateTime.now());
////	    					}
////	    					if (leaveVO.getManagerId() != null) {
////		                    	LeaveApprovalStatus LeaveApprovalStatus = new LeaveApprovalStatus();
////
////	    						LeaveApprovalStatus.setFkManagerId(leaveVO.getManagerId());
////	    						LeaveApprovalStatus.setManagerStatus(0);
////	    						LeaveApprovalStatus.setCreatedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setCreationDate(LocalDateTime.now());
////	    						LeaveApprovalStatus.setLastModifiedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setLastModifiedDate(LocalDateTime.now());
////	    					}
////	    					if (leaveVO.getHrHeadId() != null) {
////		                    	LeaveApprovalStatus LeaveApprovalStatus = new LeaveApprovalStatus();
////
////	    						LeaveApprovalStatus.setFkHrHeadId(leaveVO.getHrHeadId());
////	    						LeaveApprovalStatus.setHrHeadStatus(0);
////	    						LeaveApprovalStatus.setCreatedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setCreationDate(LocalDateTime.now());
////	    						LeaveApprovalStatus.setLastModifiedBy(leaveVO.getUsername());
////	    						LeaveApprovalStatus.setLastModifiedDate(LocalDateTime.now());
////
////	    					}
////	    					
////	    					return LeaveApprovalStatusRepository.save(LeaveApprovalStatus);
////	    					
////	                        leaveVO.setUserId(user.getId());
////	                        leaveVO.setMessage("Leave added successfully");
////	                        leaveVO.setStatus(0);
////	                        leaveVO.setNoOfDays((int) noOfWorkingDays);
////	                        Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////	                        leaveBO.setCreatedBy(leaveVO.getUsername());
////	                        leaveBO.setCreationDate(LocalDateTime.now());
////	                        leaveBO.setLastModifiedBy(leaveVO.getUsername());
////	                        leaveBO.setLastModifiedDate(LocalDateTime.now());
////
////	                        return leaveRepository.save(leaveBO).map(savedLeave -> leaveVO);
////	                    }
////	                });
////	        });
////	}
//	
//
////	private Mono<LeaveVO> addGeneralAndCompOffLeave(LeaveVO leaveVO, UserProfileVO user) {
////		System.out.println("Entered");
////	    String empLocation = user.getLocation();
////
////	    return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(), leaveVO.getToDate())
////	            .flatMap(excludedDays -> {
////	                long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(), leaveVO.getToDate(), excludedDays);
////	                System.out.println(noOfWorkingDays);
////	                return webClientBuilder.build()
////	                        .get()
////	                        .uri(Constants.USER_SERVICE_URL + "user/deductEmployeeLeaveBalance/" + user.getId() + "/"
////	                                + leaveVO.getLeaveTypeId() + "/" + (int) noOfWorkingDays)
////	                        .retrieve()
////	                        .bodyToMono(LeaveDeductionMessage.class)
////	                        .doOnNext(a-> System.out.println(a))
////	                        .flatMap(leaveBalanceResult -> {
////	                            if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult.getMessage())) {
////	                                leaveVO.setMessage("Insufficient leave balance to apply this leave");
////	                                return Mono.just(leaveVO);
////	                            } else {
////	                                leaveVO.setUserId(user.getId());
////	                                leaveVO.setMessage("Leave added successfully");
////	                                leaveVO.setStatus(0);
////	                                leaveVO.setNoOfDays((int) noOfWorkingDays);
////
////	                                return webClientBuilder.build()
////	                                        .get()
////	                                        .uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-active-delegate-by-approver-id/" + leaveVO.getApproverId())
////	                                        .retrieve()
////	                                        .bodyToMono(DelegateResponse.class)
////	                                        .flatMap(delegateVOs -> {
////	                                            List<DelegateVO> delegateVOList = delegateVOs.getData();
////
////	                                            if (!delegateVOList.isEmpty()) {
////	                                                boolean overlap = false;
////	                                                for (DelegateVO delegateVO : delegateVOList) {
////	                                                    LocalDate leaveFromDate = delegateVO.getFromDate();
////	                                                    LocalDate leaveToDate = delegateVO.getToDate();
////	                                                    if (!(leaveToDate.isBefore(leaveVO.getFromDate()) || leaveFromDate.isAfter(leaveVO.getToDate()))) {
////	                                                        overlap = true;
////	                                                        leaveVO.setApproverStatus(2);
////	                                                        leaveVO.setDelegateId(delegateVO.getDelegateId());
////	                                                        break;
////	                                                    }
////	                                                }
////	                                                if (!overlap) {
////	                                                    leaveVO.setApproverStatus(0);
////	                                                }
////	                                            } else {
////	                                                leaveVO.setApproverStatus(0);
////	                                            }
////
////	                                            Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////	                                            leaveBO.setCreatedBy(leaveVO.getUsername());
////	                                            leaveBO.setCreationDate(LocalDateTime.now());
////	                                            leaveBO.setLastModifiedBy(leaveVO.getUsername());
////	                                            leaveBO.setLastModifiedDate(LocalDateTime.now());
////
////	                                            return leaveRepository.save(leaveBO).map(savedLeave -> leaveVO);
////	                                        });
////	                            }
////	                        });
////	            });
////	}
//
//
//
////	private Mono<LeaveVO> addGeneralAndCompOffLeave(LeaveVO leaveVO, UserProfileVO user) {
////	    String empLocation = user.getLocation();
////
////	    return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(), leaveVO.getToDate())
////	            .flatMap(excludedDays -> {
////	                long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(), leaveVO.getToDate(), excludedDays);
////
////	                leaveVO.setUserId(user.getId());
////	                leaveVO.setMessage("Leave added successfully");
////	                leaveVO.setStatus(0);
////	                leaveVO.setNoOfDays((int) noOfWorkingDays);
////
////	                return webClientBuilder.build()
////	                        .get()
////	                        .uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-active-delegate-by-approver-id/" + leaveVO.getApproverId())
////	                        .retrieve()
////	                        .bodyToMono(DelegateResponse.class)
////	                        .flatMap(delegateVOs -> {
////	                            List<DelegateVO> delegateVOList = delegateVOs.getData();
////
////	                            if (!delegateVOList.isEmpty()) {
////	                                boolean overlap = false;
////	                                for (DelegateVO delegateVO : delegateVOList) {
////	                                    LocalDate leaveFromDate = delegateVO.getFromDate();
////	                                    LocalDate leaveToDate = delegateVO.getToDate();
////	                                    if (!(leaveToDate.isBefore(leaveVO.getFromDate()) || leaveFromDate.isAfter(leaveVO.getToDate()))) {
////	                                        overlap = true;
////	                                        leaveVO.setApproverStatus(2);
////	                                        leaveVO.setDelegateId(delegateVO.getDelegateId());
////	                                        break;
////	                                    }
////	                                }
////	                                if (!overlap) {
////	                                    leaveVO.setApproverStatus(0);
////	                                }
////	                            } else {
////	                                leaveVO.setApproverStatus(0);
////	                            }
////
////	                            Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////	                            leaveBO.setCreatedBy(leaveVO.getUsername());
////	                            leaveBO.setCreationDate(LocalDateTime.now());
////	                            leaveBO.setLastModifiedBy(leaveVO.getUsername());
////	                            leaveBO.setLastModifiedDate(LocalDateTime.now());
////
////	                            // Save leave to the repository first
////	                            return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
////	                                // Deduct leave balance
////	                                return webClientBuilder.build()
////	                                        .get()
////	                                        .uri(Constants.USER_SERVICE_URL + "user/deductEmployeeLeaveBalance/" + user.getId() + "/"
////	                                                + leaveVO.getLeaveTypeId() + "/" + leaveVO.getNoOfDays())
////	                                        .retrieve()
////	                                        .bodyToMono(LeaveDeductionMessage.class)
////	                                        .flatMap(leaveBalanceResult -> {
////	                                            if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult.getMessage())) {
////	                                                leaveVO.setMessage("Insufficient leave balance to apply this leave");
////	                                            } else {
////	                                                leaveVO.setMessage("Leave added successfully");
////	                                            }
////	                                            return Mono.just(leaveVO);
////	                                        });
////	                            });
////	                        });
////	            });
////	}
//
//
//	// String username = leaveVO.getUsername();
////
////		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + username)
////				.retrieve().bodyToMono(UserResponse.class).flatMap(response -> {
////					if (response != null && response.getData() != null) {
////						UserProfileVO user = response.getData();
////						String empLocation = user.getLocation();
////						System.out.println(user.getId());
////						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(),
////								leaveVO.getToDate()).flatMap(excludedDays -> {
////									long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(),
////											leaveVO.getToDate(), excludedDays);
////									
////									leaveVO.setUserId(user.getId());
////									leaveVO.setMessage("Leave added successfully");
////									leaveVO.setStatus(0);
////									leaveVO.setNoOfDays((int) noOfWorkingDays);
////
////									return webClientBuilder.build().get().uri(Constants.DELEGATE_SERVICE_URL
////											+ "delegate/get-all-active-delegate-by-approver-id/" + leaveVO.getApproverId())
////											.retrieve().bodyToMono(DelegateResponse.class).flatMap(delegateVOs -> {
////												List<DelegateVO> delegateVOList = delegateVOs.getData();
////
////												if (!delegateVOList.isEmpty()) {
////													boolean overlap = false;
////													for (DelegateVO delegateVO : delegateVOList) {
////														LocalDate leaveFromDate = delegateVO.getFromDate();
////														LocalDate leaveToDate = delegateVO.getToDate();
////														if (!(leaveToDate.isBefore(leaveVO.getFromDate())
////																|| leaveFromDate.isAfter(leaveVO.getToDate()))) {
////															overlap = true;
////															leaveVO.setApproverStatus(2);
////															leaveVO.setDelegateId(delegateVO.getDelegateId());
////															break;
////														}
////													}
////													if (!overlap) {
////														leaveVO.setApproverStatus(0);
////													}
////												} else {
////													leaveVO.setApproverStatus(0);
////												}
////
////												Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////
////												leaveBO.setCreatedBy(leaveVO.getUsername());
////												leaveBO.setCreationDate(LocalDateTime.now());
////												leaveBO.setLastModifiedBy(leaveVO.getUsername());
////												leaveBO.setLastModifiedDate(LocalDateTime.now());
////
////												return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
////												    if (leaveVO.getLeaveTypeId() == 5 || leaveVO.getLeaveTypeId() == 6 || leaveVO.getLeaveTypeId() == 7 || leaveVO.getLeaveTypeId() == 8 || leaveVO.getLeaveTypeId() == 11) {
////												        return Mono.just(leaveVO);
////												    } else {
////												        return webClientBuilder.build()
////												            .get()
////												            .uri(Constants.USER_SERVICE_URL + "user/deductEmployeeLeaveBalance/" + user.getId() + "/"
////												                + leaveVO.getLeaveTypeId() + "/" + leaveVO.getNoOfDays())
////												            .retrieve()
////												            .bodyToMono(LeaveDeductionMessage.class)
////												            .flatMap(leaveBalanceResult -> {
////												                System.out.println(leaveBalanceResult.getMessage());
////												                if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult.getMessage())) {
////												                    leaveVO.setMessage("Insufficient leave balance to apply this leave");
////												                } else {
////												                    leaveVO.setMessage("Leave added successfully");
////												                }
////												                return Mono.just(leaveVO);
////												            });
////												    }
////												});
////											});
////								});
////					} else {
////						return Mono.just(leaveVO);
////					}
////				});
////	}
//
////	@Override
////	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
////		String username = leaveVO.getUsername();
////
////		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + username)
////				.retrieve().bodyToMono(UserResponse.class).flatMap(response -> {
////					if (response != null && response.getData() != null) {
////						UserProfileVO user = response.getData();
////						String empLocation = user.getLocation();
////						System.out.println(user.getId());
////						return fetchHolidaysAndCalculateExcludedDays(empLocation, leaveVO.getFromDate(),
////								leaveVO.getToDate()).flatMap(excludedDays -> {
////									long noOfWorkingDays = calculateWorkingDays(leaveVO.getFromDate(),
////											leaveVO.getToDate(), excludedDays);
////									
////									leaveVO.setUserId(user.getId());
////									leaveVO.setMessage("Leave added successfully");
////									leaveVO.setStatus(0);
////									leaveVO.setNoOfDays((int) noOfWorkingDays);
////
////									return webClientBuilder.build().get().uri(Constants.DELEGATE_SERVICE_URL
////											+ "delegate/get-all-active-delegate-by-approver-id/" + leaveVO.getApproverId())
////											.retrieve().bodyToMono(DelegateResponse.class).flatMap(delegateVOs -> {
////												List<DelegateVO> delegateVOList = delegateVOs.getData();
////
////												if (!delegateVOList.isEmpty()) {
////													boolean overlap = false;
////													for (DelegateVO delegateVO : delegateVOList) {
////														LocalDate leaveFromDate = delegateVO.getFromDate();
////														LocalDate leaveToDate = delegateVO.getToDate();
////														if (!(leaveToDate.isBefore(leaveVO.getFromDate())
////																|| leaveFromDate.isAfter(leaveVO.getToDate()))) {
////															overlap = true;
////															leaveVO.setApproverStatus(2);
////															leaveVO.setDelegateId(delegateVO.getDelegateId());
////															break;
////														}
////													}
////													if (!overlap) {
////														leaveVO.setApproverStatus(0);
////													}
////												} else {
////													leaveVO.setApproverStatus(0);
////												}
////
////												Leave leaveBO = commonMapper.mapLeaveFromVO(leaveVO);
////
////												leaveBO.setCreatedBy(leaveVO.getUsername());
////												leaveBO.setCreationDate(LocalDateTime.now());
////												leaveBO.setLastModifiedBy(leaveVO.getUsername());
////												leaveBO.setLastModifiedDate(LocalDateTime.now());
////
////												return leaveRepository.save(leaveBO).flatMap(savedLeave -> {
////												    if (leaveVO.getLeaveTypeId() == 5 || leaveVO.getLeaveTypeId() == 6 || leaveVO.getLeaveTypeId() == 7 || leaveVO.getLeaveTypeId() == 8 || leaveVO.getLeaveTypeId() == 11) {
////												        return Mono.just(leaveVO);
////												    } else {
////												        return webClientBuilder.build()
////												            .get()
////												            .uri(Constants.USER_SERVICE_URL + "user/deductEmployeeLeaveBalance/" + user.getId() + "/"
////												                + leaveVO.getLeaveTypeId() + "/" + leaveVO.getNoOfDays())
////												            .retrieve()
////												            .bodyToMono(LeaveDeductionMessage.class)
////												            .flatMap(leaveBalanceResult -> {
////												                System.out.println(leaveBalanceResult.getMessage());
////												                if ("Insufficient leave balance to apply this leave".equals(leaveBalanceResult.getMessage())) {
////												                    leaveVO.setMessage("Insufficient leave balance to apply this leave");
////												                } else {
////												                    leaveVO.setMessage("Leave added successfully");
////												                }
////												                return Mono.just(leaveVO);
////												            });
////												    }
////												});
////											});
////								});
////					} else {
////						return Mono.just(leaveVO);
////					}
////				});
////	}
//
//	private Mono<Long> fetchHolidaysAndCalculateExcludedDays(String empLocation, LocalDate fromDate, LocalDate toDate) {
//		return webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "holiday/get-holidays-by-location/" + empLocation).retrieve()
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
//	private long calculateWorkingDays(LocalDate fromDate, LocalDate toDate, long excludedDays) {
//		long workingDays = 0;
//		LocalDate currentDate = fromDate;
//		while (!currentDate.isAfter(toDate)) {
//			if (currentDate.getDayOfWeek() != DayOfWeek.SATURDAY && currentDate.getDayOfWeek() != DayOfWeek.SUNDAY) {
//				workingDays++;
//			}
//			currentDate = currentDate.plusDays(1);
//		}
//		return workingDays - excludedDays;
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
//
//	@Override
//	public Flux<LeaveVO> cancelLeave(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					if (leave.getFromDate().isBefore(LocalDate.now()) || leave.getStatus() == 1) {
//						leave.setStatus(3);
//						leave.setEmployeeComment(leaveVO.getEmployeeComment());
//
//						return webClientBuilder.build().get()
//								.uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-delegate-by-approver-id/"
//										+ leave.getApproverId())
//								.retrieve().bodyToMono(DelegateResponse.class).flatMap(delegateVOs -> {
//									List<DelegateVO> delegateVOList = delegateVOs.getData();
//
//									if (!delegateVOList.isEmpty()) {
//										boolean overlap = delegateVOList.stream().anyMatch(
//												delegateVO -> !(delegateVO.getToDate().isBefore(leave.getFromDate())
//														|| delegateVO.getFromDate().isAfter(leave.getToDate())));
//
//										if (overlap) {
//											leave.setApproverStatus(2);
//											leaveVO.setDelegateId(delegateVOList.get(0).getDelegateId());
//										} else {
//											leave.setApproverStatus(0);
//										}
//									} else {
//										leave.setApproverStatus(0);
//									}
//
//									return leaveRepository.save(leave).flatMap(updatedLeave -> {
//										LeaveVO updatedLeaveVO = commonMapper.mapLeaveFromBO(updatedLeave);
//										updatedLeaveVO.setMessage("Leave canceled successfully");
//										return Mono.just(updatedLeaveVO);
//									});
//								});
//					} else {
//						leave.setApproverStatus(10);
//						leave.setStatus(2);
//						leave.setEmployeeComment(leaveVO.getEmployeeComment());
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
//
//	@Override
//	public Flux<LeaveVO> getAllLeaveOfUser(String userName) {
//		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + userName)
//				.retrieve().bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						return leaveRepository.findByUserId(user.getId()).flatMap(leave -> {
//							return leaveTypeRepository.findById(leave.getLeaveTypeId()).flatMap(leaveType -> {
//								leave.setLeaveType(Mono.just(leaveType));
//								LeaveVO leaveVO = commonMapper.mapLeaveFromBO(leave);
//								leaveVO.setLeaveStatus(mapToLeaveStatusEnum(leave.getStatus()));
//								return webClientBuilder.build().get()
//										.uri(Constants.USER_SERVICE_URL + "user/getUserById/" + leave.getApproverId())
//										.retrieve().bodyToMono(UserResponse.class).map(approverResponse -> {
//											if (approverResponse != null && approverResponse.getData() != null) {
//												String approverName = approverResponse.getData().getFirstName() + " "
//														+ approverResponse.getData().getLastName();
//												leaveVO.setApproverName(approverName);
//											}
//											return leaveVO;
//										});
//							});
//						}).collectSortedList((leave1, leave2) -> Integer.compare(leave1.getId(), leave2.getId()))
//								.flatMapMany(Flux::fromIterable);
//					} else {
//						return Flux.empty();
//					}
//				});
//	}
//
////	@Override
////	public Mono<Void> updateApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId) {
////		System.out.println("Entered");
////	    Flux<Leave> leavesToUpdate = leaveRepository
////	            .findByCreationDateBetweenAndApproverIdAndApproverStatus(fromDate, toDate, approverId, 0);
////	    
////	    return leavesToUpdate
////	            .flatMap(leave -> {
////	                leave.setApproverStatus(2);
////	                return leaveRepository.save(leave);
////	            })
////	            .then()
////	            .switchIfEmpty(Mono.empty());
////	}
//
////	@Override
////	public Mono<Void> updateApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId) {
////
////	    return leaveRepository
////	            .findByApproverIdAndApproverStatus(approverId, 0)
////	            .filter(leave -> {
////	                LocalDate leaveFromDate = leave.getFromDate();
////	                LocalDate leaveToDate = leave.getToDate();
////
////	                boolean condition1 = (leaveFromDate.isBefore(fromDate) && (leaveToDate.isEqual(toDate) || (leaveToDate.isAfter(fromDate) && leaveToDate.isBefore(toDate))));
////	                boolean condition2 = (leaveFromDate.isEqual(fromDate) && (leaveToDate.isEqual(toDate) || (leaveToDate.isAfter(fromDate) && leaveToDate.isBefore(toDate)) || leaveToDate.isAfter(toDate) ));
////	                boolean condition3 = (leaveFromDate.isAfter(fromDate) && leaveFromDate.isBefore(toDate) && ((leaveToDate.isAfter(fromDate) && leaveToDate.isBefore(toDate) )|| leaveToDate.isEqual(toDate) || leaveToDate.isAfter(toDate)));
////
////	                return condition1 || condition2 || condition3;
////	            })
////	            .flatMap(leave -> {
////	                leave.setApproverStatus(2);
////	                return leaveRepository.save(leave);
////	            })
////	            .then()
////	            .switchIfEmpty(Mono.empty());
////	}
//
//	@Override
//	public Mono<Void> updateApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId,
//			Integer delegateId) {
//		return leaveRepository.findByApproverIdAndApproverStatus(approverId, 0).filter(leave -> {
//			LocalDate leaveFromDate = leave.getFromDate();
//			LocalDate leaveToDate = leave.getToDate();
//
//			return !(leaveToDate.isBefore(fromDate) || leaveFromDate.isAfter(toDate));
//		}).flatMap(leave -> {
//			leave.setApproverStatus(2);
//			leave.setDelegateId(delegateId);
//			return leaveRepository.save(leave);
//		}).then();
//	}
//
//	@Override
//	public Flux<LeaveVO> getAllLeaveForCancellation(String userName) {
//		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + userName)
//				.retrieve().bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						Integer userId = user.getId();
//
//						Flux<Leave> leaveFlux = leaveRepository.findByApproverIdAndApproverStatusAndStatus(userId, 0,
//								3);
//
//						return leaveFlux.flatMap(leave -> {
//							return leaveTypeRepository.findById(leave.getLeaveTypeId()).flatMap(leaveType -> {
//								leave.setLeaveType(Mono.just(leaveType));
//								LeaveVO leaveVO = commonMapper.mapLeaveFromBO(leave);
//								leaveVO.setLeaveStatus(mapToLeaveStatusEnum(leave.getStatus()));
//
//								return webClientBuilder.build().get()
//										.uri(Constants.USER_SERVICE_URL + "user/getUserById/" + leave.getUserId())
//										.retrieve().bodyToMono(UserResponse.class).map(userResponse -> {
//											if (userResponse != null && userResponse.getData() != null) {
//												String employeeName = userResponse.getData().getFirstName() + " "
//														+ userResponse.getData().getLastName();
//												leaveVO.setEmployeeName(employeeName);
//											}
//											return leaveVO;
//										});
//							});
//						}).sort((leaveVO1, leaveVO2) -> Integer.compare(leaveVO1.getId(), leaveVO2.getId())); // Sort
//																												// based
//																												// on ID
//
//					} else {
//						return Flux.empty();
//					}
//				});
//	}
//
//	@Override
//	public Flux<LeaveVO> getAllLeaveForDelegateCancellation(String userName) {
//		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + userName)
//				.retrieve().bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//
//						return webClientBuilder.build().get()
//								.uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-delegate-by-delegate-id/"
//										+ user.getId())
//								.retrieve().bodyToMono(DelegateResponse.class).flatMapMany(delegateVOs -> {
//									List<DelegateVO> delegateVOList = delegateVOs.getData();
//									List<Flux<LeaveVO>> leaveMonos = new ArrayList<>();
//
//									if (!delegateVOList.isEmpty()) {
//										for (DelegateVO delegateVO : delegateVOList) {
//											Flux<LeaveVO> leaveMono = leaveRepository
//													.findByApproverIdAndDelegateIdAndApproverStatusAndStatus(
//															delegateVO.getApproverId(), delegateVO.getDelegateId(), 2,
//															3)
//													.flatMap(leave -> {
//														return leaveTypeRepository.findById(leave.getLeaveTypeId())
//																.flatMap(leaveType -> {
//																	leave.setLeaveType(Mono.just(leaveType));
//																	LeaveVO leaveVO = commonMapper
//																			.mapLeaveFromBO(leave);
//																	leaveVO.setLeaveStatus(
//																			mapToLeaveStatusEnum(leave.getStatus()));
//
//																	return webClientBuilder.build().get()
//																			.uri(Constants.USER_SERVICE_URL
//																					+ "user/getUserById/"
//																					+ leave.getUserId())
//																			.retrieve().bodyToMono(UserResponse.class)
//																			.map(userResponse -> {
//																				if (userResponse != null && userResponse
//																						.getData() != null) {
//																					String employeeName = userResponse
//																							.getData().getFirstName()
//																							+ " "
//																							+ userResponse.getData()
//																									.getLastName();
//																					leaveVO.setEmployeeName(
//																							employeeName);
//																				}
//																				return leaveVO;
//																			});
//																});
//													});
//
//											leaveMonos.add(leaveMono);
//										}
//									}
//
//									return Flux.merge(leaveMonos).sort(Comparator.comparing(LeaveVO::getId));
//								});
//					} else {
//						return Flux.empty();
//					}
//				});
//	}
//
//	@Override
//	public Flux<LeaveVO> getAllLeaveForApproval(String userName) {
//		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + userName)
//				.retrieve().bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						Integer userId = user.getId();
//
//						Flux<Leave> leaveFlux = leaveRepository.findByApproverIdAndApproverStatusAndStatus(userId, 0,
//								0);
//
//						return leaveFlux.flatMap(leave -> {
//							return leaveTypeRepository.findById(leave.getLeaveTypeId()).flatMap(leaveType -> {
//								leave.setLeaveType(Mono.just(leaveType));
//								LeaveVO leaveVO = commonMapper.mapLeaveFromBO(leave);
//								leaveVO.setLeaveStatus(mapToLeaveStatusEnum(leave.getStatus()));
//
//								return webClientBuilder.build().get()
//										.uri(Constants.USER_SERVICE_URL + "user/getUserById/" + leave.getUserId())
//										.retrieve().bodyToMono(UserResponse.class).map(userResponse -> {
//											if (userResponse != null && userResponse.getData() != null) {
//												String employeeName = userResponse.getData().getFirstName() + " "
//														+ userResponse.getData().getLastName();
//												leaveVO.setEmployeeName(employeeName);
//											}
//											return leaveVO;
//										});
//							});
//						}).sort((leaveVO1, leaveVO2) -> Integer.compare(leaveVO1.getId(), leaveVO2.getId()));
//
//					} else {
//						return Flux.empty();
//					}
//				});
//	}
//
//	@Override
//	public Flux<LeaveVO> getAllLeaveForDelegateApproval(String userName) {
//		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL + "user/getUserByName/" + userName)
//				.retrieve().bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//
//						return webClientBuilder.build().get()
//								.uri(Constants.DELEGATE_SERVICE_URL + "delegate/get-all-delegate-by-delegate-id/"
//										+ user.getId())
//								.retrieve().bodyToMono(DelegateResponse.class).flatMapMany(delegateVOs -> {
//									List<DelegateVO> delegateVOList = delegateVOs.getData();
//									List<Flux<LeaveVO>> leaveMonos = new ArrayList<>();
//
//									if (!delegateVOList.isEmpty()) {
//										for (DelegateVO delegateVO : delegateVOList) {
//											Flux<LeaveVO> leaveMono = leaveRepository
//													.findByApproverIdAndDelegateIdAndApproverStatusAndStatus(
//															delegateVO.getApproverId(), delegateVO.getDelegateId(), 2,
//															0)
//													.flatMap(leave -> {
//														return leaveTypeRepository.findById(leave.getLeaveTypeId())
//																.flatMap(leaveType -> {
//																	leave.setLeaveType(Mono.just(leaveType));
//																	LeaveVO leaveVO = commonMapper
//																			.mapLeaveFromBO(leave);
//																	leaveVO.setLeaveStatus(
//																			mapToLeaveStatusEnum(leave.getStatus()));
//
//																	return webClientBuilder.build().get()
//																			.uri(Constants.USER_SERVICE_URL
//																					+ "user/getUserById/"
//																					+ leave.getUserId())
//																			.retrieve().bodyToMono(UserResponse.class)
//																			.map(userResponse -> {
//																				if (userResponse != null && userResponse
//																						.getData() != null) {
//																					String employeeName = userResponse
//																							.getData().getFirstName()
//																							+ " "
//																							+ userResponse.getData()
//																									.getLastName();
//																					leaveVO.setEmployeeName(
//																							employeeName);
//																				}
//																				return leaveVO;
//																			});
//																});
//													});
//
//											leaveMonos.add(leaveMono);
//										}
//									}
//
//									return Flux.merge(leaveMonos).sort(Comparator.comparing(LeaveVO::getId));
//								});
//					} else {
//						return Flux.empty();
//					}
//				});
//	}
//
////	@Override
////	public Flux<LeaveVO> approveLeave(List<LeaveVO> leaveVOList) {
////		return Flux.fromIterable(leaveVOList)
////				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
////					leave.setApproverStatus(1);
////					leave.setStatus(1);
////					leave.setManagerComment(leaveVO.getManagerComment());
////					webClientBuilder.build().get().uri(
////							Constants.USER_SERVICE_URL+"/addEmployeeLeaveAllocated/"+leave.getUserId()+"/"+leave.getLeaveTypeId()+"/"+leave.getNoOfDays())
////							.retrieve().toBodilessEntity().then(Mono.just(leaveVO));
////					return leaveRepository.save(leave).map(updatedLeave -> {
////						LeaveVO updatedLeaveVO = new LeaveVO();
////						updatedLeaveVO.setId(updatedLeave.getId());
////						updatedLeaveVO.setMessage("Leave Approved successfully");
////						return updatedLeaveVO;
////					});
////				}));
////	}
//
//	@Override
//	public Flux<LeaveVO> approveLeave(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(1);
//					leave.setStatus(1);
//					leave.setManagerComment(leaveVO.getManagerComment());
//
//					Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
//
//					Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build().get()
//							.uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveAllocated/" + leave.getUserId()
//									+ "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					return Mono.when(updatedLeaveMono, webClientCall).then(Mono.just(leaveVO));
//				}));
//	}
//
//	@Override
//	public Flux<LeaveVO> rejectLeave(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(4);
//					leave.setStatus(4);
//					leave.setManagerComment(leaveVO.getManagerComment());
//
//					Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
//
//					Mono<ResponseEntity<Void>> webClientCall = webClientBuilder
//							.build().get().uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/"
//									+ leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					return Mono.when(updatedLeaveMono, webClientCall).then(Mono.just(leaveVO));
//				}));
//	}
//
//	@Override
//	public Flux<LeaveVO> delegateApproveLeave(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(3);
//					leave.setStatus(1);
//					leave.setManagerComment(leaveVO.getManagerComment());
//
//					Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
//
//					Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build().get()
//							.uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveAllocated/" + leave.getUserId()
//									+ "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					return Mono.when(updatedLeaveMono, webClientCall).then(Mono.just(leaveVO));
//				}));
//	}
//
//	@Override
//	public Flux<LeaveVO> delegateRejectLeave(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(5);
//					leave.setStatus(4);
//					leave.setManagerComment(leaveVO.getManagerComment());
//
//					Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
//
//					Mono<ResponseEntity<Void>> webClientCall = webClientBuilder
//							.build().get().uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/"
//									+ leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					return Mono.when(updatedLeaveMono, webClientCall).then(Mono.just(leaveVO));
//				}));
//	}
//
//	private LeaveStatus mapToLeaveStatusEnum(int status) {
//
//		switch (status) {
//		case 0:
//			return LeaveStatus.PENDING;
//		case 1:
//			return LeaveStatus.APPROVED;
//		case 2:
//			return LeaveStatus.CANCELED;
//		case 3:
//			return LeaveStatus.REQUEST_FOR_CANCEL;
//		case 4:
//			return LeaveStatus.APPROVAL_REJECTED;
//		case 5:
//			return LeaveStatus.CANCELLATION_REJECTED;
//		default:
//			throw new IllegalArgumentException("Invalid display mode value: " + status);
//		}
//	}
//
//	@Override
//	public Flux<LeaveVO> approveCancel(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(6);
//					leave.setStatus(2);
//					leave.setManagerComment(leaveVO.getManagerComment());
//
//					Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
//
//					Mono<ResponseEntity<Void>> webClientCall1 = webClientBuilder
//							.build().get().uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/"
//									+ leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build().get()
//							.uri(Constants.USER_SERVICE_URL + "/user/deductEmployeeLeaveAllocated/" + leave.getUserId()
//									+ "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					return Mono.when(updatedLeaveMono, webClientCall1, webClientCall).then(Mono.just(leaveVO));
//				}));
//	}
//
//	@Override
//	public Flux<LeaveVO> rejectCancel(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(8);
//					leave.setStatus(5);
//					leave.setManagerComment(leaveVO.getManagerComment());
//					return leaveRepository.save(leave).map(updatedLeave -> {
//						LeaveVO updatedLeaveVO = new LeaveVO();
//						updatedLeaveVO.setId(updatedLeave.getId());
//						updatedLeaveVO.setMessage("Leave Cancelled successfully");
//						return updatedLeaveVO;
//					});
//				}));
//	}
//
//	@Override
//	public Flux<LeaveVO> delegateApproveCancel(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(7);
//					leave.setStatus(2);
//					leave.setManagerComment(leaveVO.getManagerComment());
//
//					Mono<Leave> updatedLeaveMono = leaveRepository.save(leave);
//
//					Mono<ResponseEntity<Void>> webClientCall1 = webClientBuilder
//							.build().get().uri(Constants.USER_SERVICE_URL + "/user/addEmployeeLeaveBalance/"
//									+ leave.getUserId() + "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					Mono<ResponseEntity<Void>> webClientCall = webClientBuilder.build().get()
//							.uri(Constants.USER_SERVICE_URL + "/user/deductEmployeeLeaveAllocated/" + leave.getUserId()
//									+ "/" + leave.getLeaveTypeId() + "/" + leave.getNoOfDays())
//							.retrieve().toBodilessEntity();
//
//					return Mono.when(updatedLeaveMono, webClientCall1, webClientCall).then(Mono.just(leaveVO));
//				}));
//	}
//
//	@Override
//	public Flux<LeaveVO> delegateRejectCancel(List<LeaveVO> leaveVOList) {
//		return Flux.fromIterable(leaveVOList)
//				.flatMap(leaveVO -> leaveRepository.findById(leaveVO.getId()).flatMap(leave -> {
//					leave.setApproverStatus(9);
//					leave.setStatus(5);
//					leave.setManagerComment(leaveVO.getManagerComment());
//					return leaveRepository.save(leave).map(updatedLeave -> {
//						LeaveVO updatedLeaveVO = new LeaveVO();
//						updatedLeaveVO.setId(updatedLeave.getId());
//						updatedLeaveVO.setMessage("Leave Approved successfully");
//						return updatedLeaveVO;
//					});
//				}));
//	}
//
//	@Override
//	public Mono<LeaveTypeVO> getAllLeaveTypeById(Integer leaveTypeId) {
//		return leaveTypeRepository.findById(leaveTypeId).map(leaveType -> commonMapper.mapLeaveTypeFromBO(leaveType));
//
//	}
//
//	@Override
//	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//}
