package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.LocalDateTime;
import java.util.Comparator;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.entity.NegetiveLeaveConfig;
import com.galaxe.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.NegetiveLeaveConfigRepository;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.NegetiveLeaveConfigService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import org.slf4j.LoggerFactory;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class NegetiveLeaveConfigServiceImpl implements NegetiveLeaveConfigService {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	NegetiveLeaveConfigRepository negetiveLeaveConfigRepository;
	
	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	LeaveCategoryMasterRepository leaveClassificationMasterRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<NegetiveLeaveConfigVO> createNegetiveLeaveConfig(
	        NegetiveLeaveConfigVO negetiveLeaveConfigVO, String empCode) {
	    LOGGER.info("NegetiveLeaveConfigServiceImpl : createNegetiveLeaveConfig() Started");

	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse ->
	        negetiveLeaveConfigRepository
	                .findByLeaveIdAndRoleId(negetiveLeaveConfigVO.getLeaveId(), negetiveLeaveConfigVO.getRoleId())
	                .hasElement()
	                .flatMap(exists -> {
	                    if (exists) {
	                        negetiveLeaveConfigVO.setMessage("Negetive limit already allocated for this role");
	                        return Mono.just(negetiveLeaveConfigVO);
	                    } else {
	                        NegetiveLeaveConfig negetiveLeaveConfig = commonMapper
	                                .mapNegetiveLeaveConfigFromVO(negetiveLeaveConfigVO);
	                        // Set createdBy and lastModifiedBy using userResponse
	                        negetiveLeaveConfig.setCreatedBy(userResponse.getData().getId());
	                        negetiveLeaveConfig.setCreatedDate(LocalDateTime.now());
	                        negetiveLeaveConfig.setLastModifiedBy(userResponse.getData().getId());
	                        negetiveLeaveConfig.setLastModifiedDate(LocalDateTime.now());

	                        return negetiveLeaveConfigRepository.save(negetiveLeaveConfig)
	                                .map(savedNegetiveLeaveConfig -> {
	                                    negetiveLeaveConfigVO.setMessage("Leave limit allocated successfully");
	                                    return negetiveLeaveConfigVO;
	                                });
	                    }
	                })
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("NegetiveLeaveConfigServiceImpl: createNegetiveLeaveConfig() Completed");
	    });
	}


	@Override
	public Mono<NegetiveLeaveConfigVO> editNegetiveLeaveConfig(
	        NegetiveLeaveConfigVO negetiveLeaveConfigVO, String empCode) {
	    LOGGER.info("NegetiveLeaveConfigServiceImpl : editNegetiveLeaveConfig() Started");

	    Mono<UserResponse> userResponseMono = webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class);

	    return userResponseMono.flatMap(userResponse ->
	        negetiveLeaveConfigRepository.findById(negetiveLeaveConfigVO.getId())
	                .flatMap(existingLimits -> {
	                    if (existingLimits == null) {
	                        negetiveLeaveConfigVO.setMessage("Leave limit does not exist");
	                        return Mono.just(negetiveLeaveConfigVO);
	                    } else {
	                        return negetiveLeaveConfigRepository
	                                .findByLeaveIdAndRoleId(negetiveLeaveConfigVO.getLeaveId(), negetiveLeaveConfigVO.getRoleId())
	                                .filter(existing -> !existing.getId().equals(negetiveLeaveConfigVO.getId()))
	                                .hasElement()
	                                .flatMap(exists -> {
	                                    if (exists) {
	                                        negetiveLeaveConfigVO.setMessage("Negetive limit already allocated for this role");
	                                        return Mono.just(negetiveLeaveConfigVO);
	                                    } else {
	                                        NegetiveLeaveConfig negetiveLeaveConfig = existingLimits;
	                                        negetiveLeaveConfig.setNegativeAllowed(negetiveLeaveConfigVO.getNegativeAllowed());
	                                        // Set lastModifiedBy using userResponse
	                                        negetiveLeaveConfig.setLastModifiedBy(userResponse.getData().getId());
	                                        negetiveLeaveConfig.setLastModifiedDate(LocalDateTime.now());
	                                        return negetiveLeaveConfigRepository.save(negetiveLeaveConfig)
	                                                .map(savedLeaveLimit -> {
	                                                    negetiveLeaveConfigVO.setMessage("Negetive leave limit updated successfully");
	                                                    return negetiveLeaveConfigVO;
	                                                });
	                                    }
	                                });
	                    }
	                })
	                .switchIfEmpty(Mono.defer(() -> {
	                    negetiveLeaveConfigVO.setMessage("Leave limit does not exist");
	                    return Mono.just(negetiveLeaveConfigVO);
	                }))
	    )
	    .doOnTerminate(() -> {
	        LOGGER.info("NegetiveLeaveConfigServiceImpl: editNegetiveLeaveConfig() Completed");
	    });
	}


	@Override
	public Flux<NegetiveLeaveConfigVO> getAllNegetiveLeaveConfig() {
		LOGGER.info("NegetiveLeaveConfigServiceImpl : getAllNegetiveLeaveConfig() Started");
		return negetiveLeaveConfigRepository.findAll().flatMap(leaveLimit -> {
			Mono<LeaveSubCategoryMaster> leaveSubCategoryMasterMono = leaveSubCategoryMasterRepository
					.findById(leaveLimit.getLeaveId());
			Mono<RoleVO> roleMono = webClientBuilder.build().get()
					.uri(Constants.USER_SERVICE_URL + "/api/user/get-role-by-id/" + leaveLimit.getRoleId()).retrieve()
					.bodyToMono(RoleResponse.class).flatMap(response -> Mono.justOrEmpty(response.getData()));
			return Mono.zip(leaveSubCategoryMasterMono, roleMono, (leaveType, role) -> {
				NegetiveLeaveConfigVO negetiveLeaveConfigVO = commonMapper.mapNegetiveLeaveConfigFromBO(leaveLimit);
				negetiveLeaveConfigVO.setLeaveType(leaveType.getLeaveSubCategory());
				negetiveLeaveConfigVO.setRole(role.getRoleName());
				return negetiveLeaveConfigVO;
			});
		}).sort(Comparator.comparing(NegetiveLeaveConfigVO::getId)).doOnTerminate(() -> {
			LOGGER.info("NegetiveLeaveConfigServiceImpl: getAllNegetiveLeaveConfig() Completed");
		});
	}

	@Override
	public Mono<NegetiveLeaveConfigVO> getNegetiveLeaveLimit(Integer LeaveId, Integer RoleId) {
		LOGGER.info("NegetiveLeaveConfigServiceImpl : getNegetiveLeaveLimit() Started");

		return negetiveLeaveConfigRepository.findByLeaveIdAndRoleId(LeaveId, RoleId).flatMap(negetiveLeaveConfig -> {
			NegetiveLeaveConfigVO negetiveLeaveConfigVO = commonMapper
					.mapNegetiveLeaveConfigFromBO(negetiveLeaveConfig);
			return Mono.just(negetiveLeaveConfigVO);
		}).doOnTerminate(() -> {
			LOGGER.info("NegetiveLeaveConfigServiceImpl: getNegetiveLeaveLimit() Completed");
		});
	}

}
