package com.lts.userservice.service;

import java.util.List;

import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.modal.LeaveBalanceVO;
import com.lts.userservice.modal.UserProfileVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface UserProfileService {

	Flux<UserProfileVO> getAllUsers();

	Flux<UserProfileVO> getAllManagers();

	Mono<UserProfileVO> getUserProfileByUserName(String userName);

	Mono<UserProfileVO> getUserProfileByUserId(Integer userId);

	Mono<UserProfileVO> getUserProfileByEmpCode(String empCode);

	Flux<UserProfileVO> getApprovingManagerByUserName(String userName);

	Flux<UserProfileVO> getApprovingDepartmentHeadByUserName(String userName);
	
	Flux<UserProfileVO> getEmployeesUnderManagerByUserName(String userName);

	Mono<LeaveBalanceVO> getLeaveBalanceByUserIdAndLeaveTypeId(Integer userId, Integer LeaveTypeId);

	Flux<LeaveBalanceVO> getLeaveBalanceByUsername(String userName);

	Mono<Void> updateEmployeeLeaveBalance();

	Mono<String> DeductEmployeeLeaveBalance(Integer userId, Integer leaveTypeId, Integer noOfDays);
	
	Mono<String> DeductEmployeeNegetiveLeaveBalance(Integer userId, Integer leaveTypeId, Integer roleId, Integer noOfDays);

	Mono<Void> AddEmployeeLeaveBalance(Integer userId, Integer leaveTypeId, Integer noOfDays);

	Mono<Void> DeductEmployeeLeaveAllocated(Integer userId, Integer leaveTypeId, Integer noOfDays);

	Mono<Void> AddEmployeeLeaveAllocated(Integer userId, Integer leaveTypeId, Integer noOfDays);

}