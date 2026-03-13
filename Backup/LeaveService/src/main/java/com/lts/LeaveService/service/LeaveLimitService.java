package com.lts.LeaveService.service;


import com.lts.LeaveService.domain.LeaveLimitVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveLimitService {

	Mono<LeaveLimitVO> updateLeaveLimit(LeaveLimitVO leaveLimitVO, String empCode);

	Flux<LeaveLimitVO> getAllLeaveLimit();

}
