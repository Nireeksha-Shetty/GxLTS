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
import com.galaxe.lts.LeaveService.domain.LeaveLimitVO;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.LeaveLimitRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;
import com.galaxe.lts.LeaveService.service.LeaveLimitService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveLimitServiceImpl implements LeaveLimitService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveLimitRepository leaveLimitRepository;
	

	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	LeaveCategoryMasterRepository leaveClassificationMasterRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<LeaveLimitVO> updateLeaveLimit(LeaveLimitVO leaveLimitVO, String empCode) {
		LOGGER.info("LeaveLimitServiceImpl : updateLeaveLimit() Started");

		return leaveLimitRepository.findById(leaveLimitVO.getId()).flatMap(leaveLimit -> {
			leaveLimit.setLimitAllowed(leaveLimitVO.getLimitAllowed());
			leaveLimit.setLastModifiedDate(LocalDateTime.now());
			leaveLimit.setLastModifiedBy(empCode);
			return leaveLimitRepository.save(leaveLimit).map(savedLeaveLimit -> {
				leaveLimitVO.setMessage("Leave type limit updated successfully");
				return leaveLimitVO;
			});
		}).switchIfEmpty(Mono.defer(() -> {
			leaveLimitVO.setMessage("Id does not exist");
			return Mono.just(leaveLimitVO);
		})).doOnTerminate(() -> {
			LOGGER.info("LeaveLimitServiceImpl: updateLeaveLimit() Completed");
		});
	}

	@Override
	public Flux<LeaveLimitVO> getAllLeaveLimit() {
		LOGGER.info("LeaveLimitServiceImpl : getAllLeaveLimit() Started");

		return leaveLimitRepository.findAll().flatMap(leaveLimit -> {
			Mono<LeaveSubCategoryMaster> leaveSubCategoryMasterMono = leaveSubCategoryMasterRepository
					.findById(leaveLimit.getLeaveId());
			Mono<RoleVO> roleMono = webClientBuilder.build().get()
					.uri(Constants.USER_SERVICE_URL + "/api/user/get-role-by-id/" + leaveLimit.getRoleId()).retrieve()
					.bodyToMono(RoleResponse.class).flatMap(response -> Mono.justOrEmpty(response.getData()));
			
			return Mono.zip(leaveSubCategoryMasterMono, roleMono, (leaveType, role) -> {
				LeaveLimitVO leaveLimitVO = commonMapper.mapLeaveLimitFromBO(leaveLimit);
				leaveLimitVO.setLeaveType(leaveType.getLeaveSubCategory());
				leaveLimitVO.setRole(role.getRoleName());
				return leaveLimitVO;
			});
		}).sort(Comparator.comparing(LeaveLimitVO::getId)).doOnTerminate(() -> {
			LOGGER.info("LeaveLimitServiceImpl: getAllLeaveLimit() Completed");
		});
	}

}
