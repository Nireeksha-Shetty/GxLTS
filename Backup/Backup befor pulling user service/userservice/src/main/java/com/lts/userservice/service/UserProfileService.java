package com.lts.userservice.service;

import java.util.List;

import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.modal.UserProfileVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface UserProfileService {
	
	Mono<UserProfileVO> getUserProfileByUserName(String userName);
	
	Mono<UserProfileVO> getUserProfileByUserId(Integer userId);

	Mono<UserProfileVO> getUserProfileByEmpCode(String empCode);
	
	Flux<UserProfileVO> getApprovingManagerByUserName(String userName);
	
	Flux<UserProfileVO> getApprovingDepartmentHeadByUserName(String userName);
	
	Mono<Void> updateEmployeeLeaveBalance();
	
	Mono<Void> DeductEmployeeLeaveBalance(Integer userId, Integer leaveTypeId);
	
	Mono<Void> AddEmployeeLeaveBalance(Integer userId, Integer leaveTypeId);

}