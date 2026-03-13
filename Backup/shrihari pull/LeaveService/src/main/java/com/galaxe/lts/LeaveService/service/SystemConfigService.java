package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.SystemConfigVO;
import com.galaxe.lts.LeaveService.domain.UserOfficeLocationMasterVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface SystemConfigService {

	Mono<SystemConfigVO> getByModuleNameAndConstantName(String moduleName, String cnstantName);
}
