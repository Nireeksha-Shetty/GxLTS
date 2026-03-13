package com.galaxe.lts.LeaveService.serviceImpl;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.NegetiveLeaveConfig;
import com.galaxe.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import java.time.LocalDateTime;
import java.util.Comparator;

import org.apache.logging.log4j.LogManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveCategoryMasterServiceImpl implements LeaveCategoryMasterService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveCategoryMasterRepository leaveCategoryMasterRepository;
	
	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<LeaveCategoryMasterVO> createLeaveCategory(
	        LeaveCategoryMasterVO leaveCategoryMasterVO, String empCode) {
	    LOGGER.info("LeaveCategoryMasterServiceImpl: createLeaveCategory() Started");
	    
	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse -> {
	        return leaveCategoryMasterRepository
	                .findByLeaveCategory(leaveCategoryMasterVO.getLeaveCategory())
	                .hasElement()
	                .flatMap(exists -> {
	                    if (exists) {
	                        leaveCategoryMasterVO.setMessage("Leave category already exists");
	                        return Mono.just(leaveCategoryMasterVO);
	                    } else {
	                        LeaveCategoryMaster leaveCategoryMaster = commonMapper
	                                .mapLeaveClassificationMasterFromVO(leaveCategoryMasterVO);
	                        leaveCategoryMaster.setEnabled(true);
	                        leaveCategoryMaster.setCreatedBy(userResponse.getData().getId());
	                        leaveCategoryMaster.setCreatedDate(LocalDateTime.now());
	                        leaveCategoryMaster.setLastModifiedBy(userResponse.getData().getId());
	                        leaveCategoryMaster.setLastModifiedDate(LocalDateTime.now());

	                        return leaveCategoryMasterRepository.save(leaveCategoryMaster)
	                                .map(savedLeaveCategory -> {
	                                    leaveCategoryMasterVO.setMessage("Leave category created successfully");
	                                    return leaveCategoryMasterVO;
	                                });
	                    }
	                });
	    }).doOnTerminate(() -> {
	        LOGGER.info("LeaveCategoryMasterServiceImpl: createLeaveCategory() Completed");
	    });
	}


	@Override
	public Mono<LeaveCategoryMasterVO> editLeaveCategory(LeaveCategoryMasterVO leaveCategoryMasterVO,
	        String empCode) {
	    LOGGER.info("LeaveCategoryMasterServiceImpl: editLeaveCategory() Started");

	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse -> 
	        leaveCategoryMasterRepository.findById(leaveCategoryMasterVO.getId())
	            .flatMap(existingCategory -> {
	                if (existingCategory == null) {
	                    leaveCategoryMasterVO.setMessage("Leave category does not exist");
	                    return Mono.just(leaveCategoryMasterVO);
	                } else {
	                    return leaveCategoryMasterRepository
	                            .findByLeaveCategory(leaveCategoryMasterVO.getLeaveCategory())
	                            .filter(existing -> !existing.getId().equals(leaveCategoryMasterVO.getId()))
	                            .hasElement()
	                            .flatMap(exists -> {
	                                if (exists) {
	                                    leaveCategoryMasterVO.setMessage(
	                                            "Leave category with the same category name already exists");
	                                    return Mono.just(leaveCategoryMasterVO);
	                                } else {
	                                    LeaveCategoryMaster leaveCategoryMaster = existingCategory;
	                                    leaveCategoryMaster.setLeaveCategory(leaveCategoryMasterVO.getLeaveCategory());
	                                    leaveCategoryMaster.setLeaveDescription(leaveCategoryMasterVO.getLeaveDescription());
	                                    leaveCategoryMaster.setRemarks(leaveCategoryMasterVO.getRemarks());
	                                    // Set lastModifiedBy using userResponse
	                                    leaveCategoryMaster.setLastModifiedBy(userResponse.getData().getId());
	                                    leaveCategoryMaster.setLastModifiedDate(LocalDateTime.now());

	                                    return leaveCategoryMasterRepository.save(leaveCategoryMaster)
	                                            .map(savedLeaveCategory -> {
	                                                leaveCategoryMasterVO.setMessage("Leave category updated successfully");
	                                                return leaveCategoryMasterVO;
	                                            });
	                                }
	                            });
	                }
	            })
	            .switchIfEmpty(Mono.defer(() -> {
	                leaveCategoryMasterVO.setMessage("Leave category does not exist");
	                return Mono.just(leaveCategoryMasterVO);
	            }))
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("LeaveCategoryMasterServiceImpl: editLeaveCategory() Completed");
	    });
	}



//	return leaveCategoryRepository.findById(leaveCategoryVO.getId()).flatMap(existingCategory -> {
//	if (existingCategory == null) {
//		leaveCategoryVO.setMessage("Leave category does not exist");
//		return Mono.just(leaveCategoryVO);
//	} else {
//		LeaveCategory leaveCategory = existingCategory;
//		leaveCategory.setEnabled(false);
//		leaveCategory.setLastModifiedBy(userName);
//		leaveCategory.setLastModifiedDate(LocalDateTime.now());
//
//		return leaveTypeRepository.findByFkLeaveCategoryId(leaveCategory.getId()).flatMap(leaveType -> {
//			leaveType.setEnabled(false);
//			return leaveTypeRepository.save(leaveType);
//		}).then(leaveCategoryRepository.save(leaveCategory)).map(savedLeaveCategory -> {
//			leaveCategoryVO.setMessage("Leave category disabled successfully");
//			return leaveCategoryVO;
//		});
//	}
//}).switchIfEmpty(Mono.defer(() -> {
//	leaveCategoryVO.setMessage("Leave category does not exist");
//	return Mono.just(leaveCategoryVO);
//}));
	
	@Override
	public Mono<LeaveCategoryMasterVO> deleteLeaveCategory(LeaveCategoryMasterVO leaveCategoryMasterVO, String empCode) {
	    LOGGER.info("LeaveCategoryMasterServiceImpl: deleteLeaveCategory() Started");

	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse ->
	        leaveCategoryMasterRepository.findById(leaveCategoryMasterVO.getId())
	                .flatMap(existingCategory -> {
	                    if (existingCategory == null) {
	                        leaveCategoryMasterVO.setMessage("Leave category does not exist");
	                        return Mono.just(leaveCategoryMasterVO);
	                    } else {
	                        LeaveCategoryMaster leaveCategoryMaster = existingCategory;
	                        leaveCategoryMaster.setEnabled(false);
	                        // Set lastModifiedBy using userResponse
	                        leaveCategoryMaster.setLastModifiedBy(userResponse.getData().getId());
	                        leaveCategoryMaster.setLastModifiedDate(LocalDateTime.now());
	                        
	                        return leaveSubCategoryMasterRepository.findByLeaveCategoryId(leaveCategoryMasterVO.getId())
	                                .flatMap(leaveType -> {
	                                    leaveType.setEnabled(false);
	                                    return leaveSubCategoryMasterRepository.save(leaveType);
	                                })
	                                .switchIfEmpty(Mono.empty())
	                                .then(leaveCategoryMasterRepository.save(leaveCategoryMaster))
	                                .map(savedLeaveCategory -> {
	                                    leaveCategoryMasterVO.setMessage("Leave category disabled successfully");
	                                    return leaveCategoryMasterVO;
	                                });
	                    }
	                })
	                .switchIfEmpty(Mono.defer(() -> {
	                    leaveCategoryMasterVO.setMessage("Leave category does not exist");
	                    return Mono.just(leaveCategoryMasterVO);
	                }))
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("LeaveCategoryMasterServiceImpl: deleteLeaveCategory() Completed");
	    });
	}



	@Override
	public Flux<LeaveCategoryMasterVO> getAllLeaveCategory() {
		LOGGER.info("LeaveCategoryMasterServiceImpl: getAllLeaveCategory() Started");

		return leaveCategoryMasterRepository.findAll().filter(leaveCategory -> leaveCategory.isEnabled())
				.sort(Comparator.comparing(LeaveCategoryMaster::getId)).flatMap(leaveCategory -> {
					LeaveCategoryMasterVO leaveCategoryMasterVO = commonMapper
							.mapLeaveClassificationMasterFromBO(leaveCategory);
					return Mono.just(leaveCategoryMasterVO);
				}).doOnTerminate(() -> {
					LOGGER.info("LeaveCategoryMasterServiceImpl: getAllLeaveCategory() Completed");
				});
	}
	
//	@Override
//	public Mono<LeaveClassificationMasterVO> editLeaveCategory(LeaveClassificationMasterVO leaveClassificationMasterVO, String empCode) {
//	    LOGGER.info("LeaveClassificationMasterServiceImpl: editLeaveCategory() Started");
//
//		return leaveClassificationMasterRepository.findById(leaveClassificationMasterVO.getId())
//	            .flatMap(existingCategory -> {
//	                if (existingCategory == null) {
//	                    return Mono.just("Leave category does not exist");
//	                }
//
//	                return leaveClassificationMasterRepository
//	                        .findByLeaveCategoryAndLeaveSubCategory(leaveClassificationMasterVO.getLeaveCategory(), leaveClassificationMasterVO.getLeaveSubCategory())
//	                        .hasElement()
//	                        .flatMap(exists -> {
//	                            if (exists) {
//	                                return leaveClassificationMasterRepository.findByLeaveCategoryAndLeaveSubCategory(leaveClassificationMasterVO.getLeaveCategory(), leaveClassificationMasterVO.getLeaveSubCategory())
//	                                        .flatMap(leaveCategoryWithSameAttributes -> {
//	                                            if (leaveCategoryWithSameAttributes.getId() != leaveClassificationMasterVO.getId()) {
//	                                                return Mono.just("Leave category with the same category and subcategory already exists");
//	                                            } else {
//	                                                LeaveClassificationMaster leaveClassificationMaster = existingCategory;
//	                                                leaveClassificationMaster.setLeaveCategory(leaveClassificationMasterVO.getLeaveCategory());
//	                                                leaveClassificationMaster.setLeaveSubCategory(leaveClassificationMasterVO.getLeaveSubCategory());
//	                                                leaveClassificationMaster.setLeaveDescription(leaveClassificationMasterVO.getLeaveDescription());
//	                                                leaveClassificationMaster.setLastModifiedBy(empCode);
//	                                                leaveClassificationMaster.setLastModifiedDate(LocalDateTime.now());
//
//	                                                return leaveClassificationMasterRepository.save(leaveClassificationMaster)
//	                                                        .map(savedLeaveCategory -> "Leave category updated successfully");
//	                                            }
//	                                        });
//	                            } else {
//	                                LeaveClassificationMaster leaveClassificationMaster = existingCategory;
//	                                leaveClassificationMaster.setLeaveCategory(leaveClassificationMasterVO.getLeaveCategory());
//	                                leaveClassificationMaster.setLeaveSubCategory(leaveClassificationMasterVO.getLeaveSubCategory());
//	                                leaveClassificationMaster.setLeaveDescription(leaveClassificationMasterVO.getLeaveDescription());
//	                                leaveClassificationMaster.setLastModifiedBy(empCode);
//	                                leaveClassificationMaster.setLastModifiedDate(LocalDateTime.now());
//
//	                                return leaveClassificationMasterRepository.save(leaveClassificationMaster)
//	                                        .map(savedLeaveCategory -> "Leave category updated successfully");
//	                            }
//	                        });
//	            })
//	            .switchIfEmpty(Mono.just("Leave category does not exist"))
//	            .map(message -> {
//	                LeaveClassificationMasterVO vo = new LeaveClassificationMasterVO();
//	                vo.setMessage(message);
//	                return vo;
//	            })
//	            .doOnTerminate(() -> {
//	                LOGGER.info("LeaveClassificationMasterServiceImpl: editLeaveCategory() Completed");
//	            });
//	}

}
