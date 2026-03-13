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
	

}
