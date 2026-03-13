package com.lts.LeaveService.service;

import com.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.lts.LeaveService.domain.StatusMasterVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface StatusMasterService {

	Mono<StatusMasterVO> createStatus(StatusMasterVO statusMasterVO, String empCode);
	
	Mono<StatusMasterVO> editStatus(StatusMasterVO statusMasterVO, String empCode);
	
	Flux<StatusMasterVO> getAllStatus();
		
}
