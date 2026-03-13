package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveBalanceService {
	
	Flux<LeaveBalanceVO> getLeaveBalanceByEmpCode(String empCode);
	
}
