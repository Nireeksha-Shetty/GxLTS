package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.LocalDateTime;
import java.util.Comparator;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveLimit;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.LeaveLimitRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleResponseList;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;
import com.galaxe.lts.LeaveService.service.LeaveSubCategoryMasterService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveSubCategoryMasterServiceImpl implements LeaveSubCategoryMasterService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveCategoryMasterRepository leaveCategoryMasterRepository;

	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	LeaveLimitRepository leaveLimitRepository;

	@Autowired
	CommonMapper commonMapper;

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
	@Override
	public Mono<LeaveSubCategoryMasterVO> createLeaveSubCategory(
	        LeaveSubCategoryMasterVO leaveSubCategoryMasterVO, String empCode) {
	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse ->
	        leaveSubCategoryMasterRepository
	                .findByLeaveCategoryIdAndLeaveSubCategory(
	                        leaveSubCategoryMasterVO.getLeaveCategoryId(),
	                        leaveSubCategoryMasterVO.getLeaveSubCategory())
	                .hasElement()
	                .flatMap(exists -> {
	                    if (exists) {
	                        leaveSubCategoryMasterVO.setMessage("Leave sub category already exists");
	                        return Mono.just(leaveSubCategoryMasterVO);
	                    } else {
	                        LeaveSubCategoryMaster leaveSubCategoryMaster =
	                                commonMapper.mapLeaveSubCategoryMasterFromVO(leaveSubCategoryMasterVO);
	                        leaveSubCategoryMaster.setEnabled(true);
	                        // Set createdBy and lastModifiedBy using userResponse
	                        leaveSubCategoryMaster.setCreatedBy(userResponse.getData().getId());
	                        leaveSubCategoryMaster.setCreatedDate(LocalDateTime.now());
	                        leaveSubCategoryMaster.setLastModifiedBy(userResponse.getData().getId());
	                        leaveSubCategoryMaster.setLastModifiedDate(LocalDateTime.now());

	                        return leaveSubCategoryMasterRepository.save(leaveSubCategoryMaster)
	                                .flatMap(savedLeaveType -> {
	                                    if (savedLeaveType.getLeaveCategoryId() == 2) {
	                                        return webClientBuilder.build()
	                                                .get()
	                                                .uri(Constants.USER_SERVICE_URL + "/api/user/get-all-role")
	                                                .retrieve()
	                                                .bodyToMono(RoleResponseList.class)
	                                                .flatMapMany(response -> Flux.fromIterable(response.getData()))
	                                                .flatMap(roleMono -> {
	                                                    System.out.println(roleMono.getId());
	                                                    System.out.println(savedLeaveType.getId());
	                                                    LeaveLimit leaveLimit = new LeaveLimit();
	                                                    leaveLimit.setLeaveId(savedLeaveType.getId());
	                                                    leaveLimit.setRoleId(roleMono.getId());
	                                                    leaveLimit.setLimitAllowed(0);
	                                                    leaveLimit.setCreatedBy(userResponse.getData().getId());
	                                                    leaveLimit.setCreatedDate(LocalDateTime.now());
	                                                    leaveLimit.setLastModifiedBy(userResponse.getData().getId());
	                                                    leaveLimit.setLastModifiedDate(LocalDateTime.now());
	                                                    return leaveLimitRepository.save(leaveLimit)
	                                                            .then(Mono.just(roleMono));
	                                                })
	                                                .collectList()
	                                                .map(roleMonos -> {
	                                                    leaveSubCategoryMasterVO.setMessage("Leave sub category created successfully");
	                                                    return leaveSubCategoryMasterVO;
	                                                });
	                                    } else {
	                                        leaveSubCategoryMasterVO.setMessage("Leave sub category created successfully");
	                                        return Mono.just(leaveSubCategoryMasterVO);
	                                    }
	                                });
	                    }
	                })
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("LeaveSubCategoryMasterServiceImpl: createLeaveSubCategory() Completed");
	    });
	}


	@Override
	public Mono<LeaveSubCategoryMasterVO> editLeaveSubCategory(
	        LeaveSubCategoryMasterVO leaveSubCategoryMasterVO, String empCode) {
	    LOGGER.info("LeaveSubCategoryMasterServiceImpl: editLeaveSubCategory() Started");

	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse ->
	        leaveSubCategoryMasterRepository.findById(leaveSubCategoryMasterVO.getId())
	                .flatMap(existingCategory -> {
	                    if (existingCategory == null) {
	                        leaveSubCategoryMasterVO.setMessage("Leave sub category does not exist");
	                        return Mono.just(leaveSubCategoryMasterVO);
	                    } else {
	                        System.out.println(leaveSubCategoryMasterVO.getLeaveCategoryId() + " "
	                                + leaveSubCategoryMasterVO.getLeaveSubCategory());
	                        return leaveSubCategoryMasterRepository
	                                .findByLeaveCategoryIdAndLeaveSubCategory(
	                                        leaveSubCategoryMasterVO.getLeaveCategoryId(),
	                                        leaveSubCategoryMasterVO.getLeaveSubCategory())
	                                .doOnNext(a -> System.out.println(a))
	                                .filter(existing -> !existing.getId().equals(leaveSubCategoryMasterVO.getId()))
	                                .hasElement()
	                                .flatMap(exists -> {
	                                    if (exists) {
	                                        leaveSubCategoryMasterVO.setMessage(
	                                                "Leave sub category with the same category and subcategory name already exists");
	                                        return Mono.just(leaveSubCategoryMasterVO);
	                                    } else {
	                                        LeaveSubCategoryMaster leaveSubCategoryMaster = existingCategory;
	                                        leaveSubCategoryMaster
	                                                .setLeaveSubCategory(leaveSubCategoryMasterVO.getLeaveSubCategory());
	                                        leaveSubCategoryMaster
	                                                .setLeaveDescription(leaveSubCategoryMasterVO.getLeaveDescription());
	                                        leaveSubCategoryMaster.setRemarks(leaveSubCategoryMasterVO.getRemarks());
	                                        // Set lastModifiedBy using userResponse
	                                        leaveSubCategoryMaster.setLastModifiedBy(userResponse.getData().getId());
	                                        leaveSubCategoryMaster.setLastModifiedDate(LocalDateTime.now());

	                                        return leaveSubCategoryMasterRepository.save(leaveSubCategoryMaster)
	                                                .map(savedLeaveCategory -> {
	                                                    leaveSubCategoryMasterVO
	                                                            .setMessage("Leave sub category updated successfully");
	                                                    return leaveSubCategoryMasterVO;
	                                                });
	                                    }
	                                });
	                    }
	                })
	                .switchIfEmpty(Mono.defer(() -> {
	                    leaveSubCategoryMasterVO.setMessage("Leave category does not exist");
	                    return Mono.just(leaveSubCategoryMasterVO);
	                }))
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("LeaveSubCategoryMasterServiceImpl: editLeaveSubCategory() Completed");
	    });
	}


	@Override
	public Mono<LeaveSubCategoryMasterVO> deleteLeaveSubCategory(
	        LeaveSubCategoryMasterVO leaveSubCategoryMasterVO, String empCode) {
	    LOGGER.info("LeaveSubCategoryMasterServiceImpl: deleteLeaveSubCategory() Started");

	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse ->
	        leaveSubCategoryMasterRepository.findById(leaveSubCategoryMasterVO.getId())
	                .flatMap(existingType -> {
	                    if (existingType == null) {
	                        leaveSubCategoryMasterVO.setMessage("Leave type does not exist");
	                        return Mono.just(leaveSubCategoryMasterVO);
	                    } else {
	                        LeaveSubCategoryMaster leaveSubCategoryMaster = existingType;
	                        leaveSubCategoryMaster.setEnabled(false);
	                        // Set lastModifiedBy using userResponse
	                        leaveSubCategoryMaster.setLastModifiedBy(userResponse.getData().getId());
	                        leaveSubCategoryMaster.setLastModifiedDate(LocalDateTime.now());

	                        return leaveSubCategoryMasterRepository.save(leaveSubCategoryMaster)
	                                .map(savedLeaveType -> {
	                                    leaveSubCategoryMasterVO.setMessage("Leave sub category disabled successfully");
	                                    return leaveSubCategoryMasterVO;
	                                });
	                    }
	                })
	                .switchIfEmpty(Mono.defer(() -> {
	                    leaveSubCategoryMasterVO.setMessage("Leave type does not exist");
	                    return Mono.just(leaveSubCategoryMasterVO);
	                }))
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("LeaveSubCategoryMasterServiceImpl: deleteLeaveSubCategory() Completed");
	    });
	}


	
	@Override
	public Flux<LeaveSubCategoryMasterVO> getAllLeaveSubCategory() {
	    LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategory() Started");

	    return leaveSubCategoryMasterRepository.findAll()
	            .filter(LeaveSubCategoryMaster::isEnabled)
	            .flatMap(leaveType -> leaveCategoryMasterRepository.findById(leaveType.getLeaveCategoryId())
	                    .map(leaveCategory -> {
	                        LeaveSubCategoryMasterVO leaveClassificationMasterVO = commonMapper.mapLeaveSubCategoryMasterFromBO(leaveType);
	                        leaveClassificationMasterVO.setLeaveCategory(leaveCategory.getLeaveCategory());
	                        return leaveClassificationMasterVO;
	                    })
	            )
	            .sort(Comparator.comparing(LeaveSubCategoryMasterVO::getId))
	            .doOnTerminate(() -> {
	                LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategory() Completed");
	            });
	}


	@Override
	public Flux<LeaveSubCategoryMasterVO> getAllLeaveSubCategoryByCategory(Integer leaveCategory) {
	    LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategoryByCategoryName() Started");

	    return leaveSubCategoryMasterRepository
	            .findByLeaveCategoryId(leaveCategory)
	            .filter(LeaveSubCategoryMaster::isEnabled)
	            .sort(Comparator.comparing(LeaveSubCategoryMaster::getId))
	            .flatMap(leave -> {
	                LeaveSubCategoryMasterVO leaveSubCategoryMasterVO = commonMapper.mapLeaveSubCategoryMasterFromBO(leave);
	                return Mono.just(leaveSubCategoryMasterVO);
	            })
	            .doFinally(signalType -> {
	                LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategoryByCategoryName() Completed");
	            });
	}


	@Override
	public Flux<LeaveSubCategoryMasterVO> getAllGeneralLeave() {
		 LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllGeneralLeave() Started");

		    return leaveSubCategoryMasterRepository.findByLeaveCategoryId(1)
		            .filter(LeaveSubCategoryMaster::isEnabled)
		            .flatMap(leaveType -> leaveCategoryMasterRepository.findById(leaveType.getLeaveCategoryId())
		                    .map(leaveCategory -> {
		                        LeaveSubCategoryMasterVO leaveClassificationMasterVO = commonMapper.mapLeaveSubCategoryMasterFromBO(leaveType);
		                        leaveClassificationMasterVO.setLeaveCategory(leaveCategory.getLeaveCategory());
		                        return leaveClassificationMasterVO;
		                    })
		            )
		            .sort(Comparator.comparing(LeaveSubCategoryMasterVO::getId))
		            .doOnTerminate(() -> {
		                LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategory() Completed");
		            });
	}


	@Override
	public Flux<LeaveSubCategoryMasterVO> getAllSpecialLeave() {
		 LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllSpecialLeave() Started");

		    return leaveSubCategoryMasterRepository.findByLeaveCategoryId(2)
		            .filter(LeaveSubCategoryMaster::isEnabled)
		            .flatMap(leaveType -> leaveCategoryMasterRepository.findById(leaveType.getLeaveCategoryId())
		                    .map(leaveCategory -> {
		                        LeaveSubCategoryMasterVO leaveClassificationMasterVO = commonMapper.mapLeaveSubCategoryMasterFromBO(leaveType);
		                        leaveClassificationMasterVO.setLeaveCategory(leaveCategory.getLeaveCategory());
		                        return leaveClassificationMasterVO;
		                    })
		            )
		            .sort(Comparator.comparing(LeaveSubCategoryMasterVO::getId))
		            .doOnTerminate(() -> {
		                LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategory() Completed");
		            });
	}


}
