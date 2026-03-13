package com.galaxe.lts.LeaveService.service;


import com.galaxe.lts.LeaveService.domain.LeaveLimitVO;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveLimitService {
	
	Mono<LeaveLimitVO> createLeaveLimit(LeaveLimitVO leaveLimitVO, String empCode);

	Mono<LeaveLimitVO> updateLeaveLimit(LeaveLimitVO leaveLimitVO, String empCode);

	Flux<LeaveLimitVO> getAllLeaveLimit();
	
	Mono<LeaveLimitVO> getLeaveLimitOfUser(String empCode, String roleName);

}
