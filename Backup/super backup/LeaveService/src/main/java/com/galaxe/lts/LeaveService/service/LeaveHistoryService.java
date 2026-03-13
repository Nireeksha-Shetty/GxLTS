package com.galaxe.lts.LeaveService.service;

import java.util.List;

import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveHistoryService {

	Mono<LeaveHistoryVO> addLeave(LeaveHistoryVO LeaveHistoryVO, String empCode, String role);

	Mono<LeaveHistoryVO> addNegetiveLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String role);
	
	Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode);
	
	public Flux<LeaveHistoryVO> getAllLeaveOfUser(String empcode);

}
