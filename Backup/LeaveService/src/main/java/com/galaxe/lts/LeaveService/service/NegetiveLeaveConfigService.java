package com.galaxe.lts.LeaveService.service;



import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface NegetiveLeaveConfigService {

	Mono<NegetiveLeaveConfigVO> createNegetiveLeaveConfig(NegetiveLeaveConfigVO negetiveLeaveConfigVO, String empCode);
	
	Mono<NegetiveLeaveConfigVO> editNegetiveLeaveConfig(NegetiveLeaveConfigVO negetiveLeaveConfigVO, String empCode);
	
	Flux<NegetiveLeaveConfigVO> getAllNegetiveLeaveConfig();
	
	Mono<NegetiveLeaveConfigVO> getNegetiveLeaveLimit(Integer LeaveId, Integer RoleId);

}
