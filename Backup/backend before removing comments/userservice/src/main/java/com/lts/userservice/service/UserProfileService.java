package com.lts.userservice.service;

import java.util.List;

import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.modal.UserProfileVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface UserProfileService {
	
	Mono<UserProfileVO> getUserProfileByUserName(String userName);

	Mono<UserProfileVO> getUserProfileByEmpCode(String empCode);
	
	Flux<UserProfileVO> getApprovingManagerByUserName(String userName);
	
	Flux<UserProfileVO> getApprovingDepartmentHeadByUserName(String userName);
	
	Mono<Void> updateEmployeeLeaveBalance();
	
	Mono<Void> DeductEmployeeLeaveBalance(Integer userId, Integer leaveTypeId);
	
	Mono<Void> AddEmployeeLeaveBalance(Integer userId, Integer leaveTypeId);
	
	Mono<Void> updateLeaveBalanceBasedOnType(Integer userId, Integer leaveTypeId);
	
	Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId);
	
	Mono<Void> updateCLMLBalance(Integer userId, Integer leaveTypeId);

	Mono<Void> updateMaternityLeaveBalance(Integer userId, Integer leaveTypeId);

	Mono<Void> updateMiscarriageLeaveBalance(Integer userId, Integer leaveTypeId);

	Mono<Void> updateMarriageBereavementPaternityLeaveBalance(Integer userId, Integer leaveTypeId);
    
	 public Mono<Void> updateCLMLForCurrentYearBalance(Integer userId, Integer leaveTypeId);
}