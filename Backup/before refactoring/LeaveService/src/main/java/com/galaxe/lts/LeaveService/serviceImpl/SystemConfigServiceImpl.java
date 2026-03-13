package com.galaxe.lts.LeaveService.serviceImpl;

import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.SystemConfigVO;
import com.galaxe.lts.LeaveService.repository.StatusMasterRepository;
import com.galaxe.lts.LeaveService.repository.SystemConfigRepository;
import com.galaxe.lts.LeaveService.service.StatusMasterService;
import com.galaxe.lts.LeaveService.service.SystemConfigService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Mono;

@Service
public class SystemConfigServiceImpl implements SystemConfigService {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	SystemConfigRepository systemConfigRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<SystemConfigVO> getByModuleNameAndConstantName(String moduleName, String constantName) {
	    LOGGER.info("LeaveLimitServiceImpl : getByModuleNameAndConstantName() Started");

	    return systemConfigRepository.findByModuleNameAndConstantName(moduleName, constantName)
	            .map(systemConfig -> commonMapper.mapSystemConfigFromBO(systemConfig)) .doOnTerminate(() -> {
	    	        LOGGER.info("LeaveLimitServiceImpl: updateLeaveLimit() Completed");
	    	    });
	}


}
