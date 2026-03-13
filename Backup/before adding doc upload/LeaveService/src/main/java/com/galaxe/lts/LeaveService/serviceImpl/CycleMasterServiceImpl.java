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
import com.galaxe.lts.LeaveService.domain.CycleMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.entity.CycleMaster;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.repository.CompOffHistoryRepository;
import com.galaxe.lts.LeaveService.repository.CompOffStatusRepository;
import com.galaxe.lts.LeaveService.repository.CycleMasterRepository;
import com.galaxe.lts.LeaveService.repository.LeaveAllocationRepository;
import com.galaxe.lts.LeaveService.repository.LeaveBalanceRepository;
import com.galaxe.lts.LeaveService.repository.StatusMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.CompOffHistoryService;
import com.galaxe.lts.LeaveService.service.CycleMasterService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class CycleMasterServiceImpl implements CycleMasterService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	CycleMasterRepository cycleMasterRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Flux<CycleMasterVO> getAllLopCycle() {
		LOGGER.info("CycleMasterServiceImpl: getAllLopCycle() Started");

		return cycleMasterRepository.findAll().doOnNext(a-> System.out.println(a)).filter(lopCycle -> lopCycle.isEnabled())
				.sort(Comparator.comparing(CycleMaster::getId).reversed()).flatMap(lopCycle -> {
					CycleMasterVO cycleMasterVO = commonMapper
							.mapCycleMasterFromBO(lopCycle);
					return Mono.just(cycleMasterVO);
				}).doOnTerminate(() -> {
					LOGGER.info("CycleMasterServiceImpl: getAllLopCycle() Completed");
				});
	}

	@Override
	public Mono<CycleMasterVO> createLopCycle(CycleMasterVO cycleMasterVO, String empCode) {
		 LOGGER.info("CycleMasterServiceImpl: createLopCycle() Started");
		    
		    Mono<UserResponse> userResponseMono = webClientBuilder.build()
		            .get()
		            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
		            .retrieve()
		            .bodyToMono(UserResponse.class);

		    return userResponseMono.flatMap(userResponse -> {
		        return cycleMasterRepository
		                .findByCycleName(cycleMasterVO.getCycleName())
		                .hasElement()
		                .flatMap(exists -> {
		                    if (exists) {
		                    	cycleMasterVO.setMessage("LOP Cycle already exists");
		                        return Mono.just(cycleMasterVO);
		                    } else {
		                    	CycleMaster cycleMaster = commonMapper
		                                .mapLopCycleFromVO(cycleMasterVO);
		                    	cycleMaster.setEnabled(true);
		                    	cycleMaster.setCreatedBy(userResponse.getData().getId());
		                    	cycleMaster.setCreatedDate(LocalDateTime.now());
		                        cycleMaster.setLastModifiedBy(userResponse.getData().getId());
		                        cycleMaster.setLastModifiedDate(LocalDateTime.now());

		                        return cycleMasterRepository.save(cycleMaster)
		                                .map(savedLopCycle -> {
		                                	cycleMasterVO.setMessage("LOP cycle created successfully");
		                                    return cycleMasterVO;
		                                });
		                    }
		                });
		    }).doOnTerminate(() -> {
		        LOGGER.info("CycleMasterServiceImpl: createLopCycle() Completed");
		    });
	}

	@Override
	public Mono<CycleMasterVO> editLopCycle(CycleMasterVO cycleMasterVO, String empCode) {
		  LOGGER.info("CycleMasterServiceImpl: editLopCycle() Started");

		    Mono<UserResponse> userResponseMono = webClientBuilder.build()
		            .get()
		            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
		            .retrieve()
		            .bodyToMono(UserResponse.class);

		    return userResponseMono.flatMap(userResponse -> 
		    cycleMasterRepository.findById(cycleMasterVO.getId())
		            .flatMap(exists -> {
		                if (exists == null) {
		                	cycleMasterVO.setMessage("LOP cycle does not exist");
		                    return Mono.just(cycleMasterVO);
		                } else {
		                    return cycleMasterRepository
		                            .findByCycleName(cycleMasterVO.getCycleName())
		                            .filter(existing -> !existing.getId().equals(cycleMasterVO.getId()))
		                            .hasElement()
		                            .flatMap(existingCycle -> {
		                                if (existingCycle) {
		                                	cycleMasterVO.setMessage(
		                                            "LOP cycle with the same name already exists");
		                                    return Mono.just(cycleMasterVO);
		                                } else {
		                                	CycleMaster cycleMaster = exists;
		                                	cycleMaster.setCycleName(cycleMasterVO.getCycleName());
		                                	cycleMaster.setDescription(cycleMasterVO.getDescription());
		                                	cycleMaster.setRemarks(cycleMasterVO.getRemarks());
		                                    cycleMaster.setLastModifiedBy(userResponse.getData().getId());
		                                    cycleMaster.setLastModifiedDate(LocalDateTime.now());

		                                    return cycleMasterRepository.save(cycleMaster)
		                                            .map(savedLopCycle -> {
		                                            	cycleMasterVO.setMessage("LOP cycle updated successfully");              
		                                                return cycleMasterVO;
		                                            });
		                                }
		                            });
		                }
		            })
		            .switchIfEmpty(Mono.defer(() -> {
		            	cycleMasterVO.setMessage("LOP cycle does not exist");
		                return Mono.just(cycleMasterVO);
		            }))
		    )
		    .doOnTerminate(() -> {
		        LOGGER.info("CycleMasterServiceImpl: editLopCycle() Completed");
		    });
	}

	@Override
	public Mono<CycleMasterVO> deleteLopCycle(CycleMasterVO cycleMasterVO, String empCode) {
	    LOGGER.info("CycleMasterServiceImpl: deleteLopCycle() Started");

	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse ->
	    cycleMasterRepository.findById(cycleMasterVO.getId())
	                .flatMap(existingCycle -> {
	                    if (existingCycle == null) {
	                    	cycleMasterVO.setMessage("LOP cycle does not exist");
	                        return Mono.just(cycleMasterVO);
	                    } else {
	                    	CycleMaster cycleMaster = existingCycle;
	                    	cycleMaster.setEnabled(false);
	                    	cycleMaster.setLastModifiedBy(userResponse.getData().getId());
	                    	cycleMaster.setLastModifiedDate(LocalDateTime.now());

	                        return cycleMasterRepository.save(cycleMaster)
	                                .map(savedCycle -> {
	                                	cycleMasterVO.setMessage("LOP cycle deleted successfully");
	                                    return cycleMasterVO;
	                                });
	                    }
	                })
	                .switchIfEmpty(Mono.defer(() -> {
	                	cycleMasterVO.setMessage("LOP cycle does not exist");
	                    return Mono.just(cycleMasterVO);
	                }))
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("CycleMasterServiceImpl: deleteLopCycle() Completed");
	    });
	}


}
