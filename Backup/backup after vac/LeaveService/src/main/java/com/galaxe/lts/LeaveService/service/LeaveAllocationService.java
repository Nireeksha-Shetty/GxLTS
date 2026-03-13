package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.LeaveAllocationVO;
import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.domain.LeaveConsumedVO;

import reactor.core.publisher.Flux;

public interface LeaveAllocationService {
	
	Flux<LeaveAllocationVO> getLeaveAllocationByEmpCode(String empCode);

	Flux<LeaveConsumedVO> getAllLeaveConsumedByEmpCode(String empCode);

}
