package com.lts.LeaveService.service;

import com.lts.LeaveService.domain.LeaveBalanceVO;
import com.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.lts.LeaveService.entity.LeaveBalance;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveBalanceService {
	
	Flux<LeaveBalanceVO> getLeaveBalanceByEmpCode(String empCode);
	
}
