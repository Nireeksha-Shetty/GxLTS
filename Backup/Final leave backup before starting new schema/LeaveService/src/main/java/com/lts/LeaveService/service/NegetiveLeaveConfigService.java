package com.lts.LeaveService.service;

import com.lts.LeaveService.modal.LeaveCategoryVO;
import com.lts.LeaveService.modal.LeaveTypeVO;
import com.lts.LeaveService.modal.NegetiveLeaveConfigVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface NegetiveLeaveConfigService {

	Mono<NegetiveLeaveConfigVO> createNegetiveLeaveConfig(NegetiveLeaveConfigVO negetiveLeaveConfigVO, String userName);
	
	Mono<NegetiveLeaveConfigVO> editNegetiveLeaveConfig(NegetiveLeaveConfigVO negetiveLeaveConfigVO, String userName);
	
	Flux<NegetiveLeaveConfigVO> getAllNegetiveLeaveConfig();
	
	Mono<NegetiveLeaveConfigVO> getNegetiveLeaveLimit(Integer LeaveId, Integer RoleId);

}
