package com.lts.leaveservice.service;

import java.util.List;

import com.lts.leaveservice.domain.Leave;
import com.lts.leaveservice.modal.LeaveCategoryVO;
import com.lts.leaveservice.modal.LeaveTypeVO;
import com.lts.leaveservice.modal.LeaveVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveService {

//	Mono<LeaveCategoryVO> createLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName);
//
//	Mono<LeaveTypeVO> createLeaveType(LeaveTypeVO leaveTypeVO, String userName);
//
	Mono<Leave> addLeave(Leave leave);

	Flux<LeaveCategoryVO> getAllLeaveCategory();

	Flux<LeaveTypeVO> getAllLeaveTypeByCategory(Integer categoryId);

//	Flux<Leave> getAllLeaveOfUser(String userName);

}
