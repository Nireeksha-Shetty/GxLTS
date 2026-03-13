package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.domain.StatusMasterVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface StatusMasterService {

	Mono<StatusMasterVO> createStatus(StatusMasterVO statusMasterVO, String empCode);
	
	Mono<StatusMasterVO> editStatus(StatusMasterVO statusMasterVO, String empCode);
	
	Flux<StatusMasterVO> getAllStatus();
		
	Mono<StatusMasterVO> getStatusById(Integer statusId);
}
