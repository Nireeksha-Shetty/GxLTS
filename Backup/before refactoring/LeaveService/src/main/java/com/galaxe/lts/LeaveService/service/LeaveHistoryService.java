package com.galaxe.lts.LeaveService.service;

import java.util.List;

import com.galaxe.lts.LeaveService.domain.*;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveHistoryService {

	Mono<LeaveHistoryVO> addLeave(LeaveHistoryVO LeaveHistoryVO, String empCode, String role);

	Mono<LeaveHistoryVO> addNegetiveLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String role);
	
	Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode);
	
	Flux<UserLeaveVO> getAllLeaveOfUserForCancellation(String empcode);
	
	Flux<UserLeaveVO> getAllLeaveOfUser(String empcode);
	
	Flux<LeaveStatusVO> getAllLeaveStatusBasedOnLeaveId(Integer id);
	
	Flux<LeaveHistoryVO> getAllLeaveOfUserWithApproverDetails(String empcode);

	Flux<UserLeaveVO> filterLeaveOfUser(LeaveHistoryVO leaveHistoryVO, String empcode);
		
	Flux<LeaveHistoryVO> approveLeaveByManager(List<LeaveHistoryVO> leaveHistoryVO, String empcode);
	
	Flux<LeaveHistoryVO> approveLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> approveLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> approveLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> rejectLeaveByManager(List<LeaveHistoryVO> leaveHistoryVO, String empcode);
	
	Flux<LeaveHistoryVO> rejectLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> rejectLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> rejectLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);
		
	Flux<LeaveHistoryVO> approveCancelLeaveByManager(List<LeaveHistoryVO> leaveHistoryVO, String empcode);
	
	Flux<LeaveHistoryVO> approveCancelLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> approveCancelLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> approveCancelLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> rejectCancelLeaveByManager(List<LeaveHistoryVO> leaveHistoryVO, String empcode);
	
	Flux<LeaveHistoryVO> rejectCancelLeaveByAccountHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> rejectCancelLeaveByIndiaHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> rejectCancelLeaveByHrHead(List<LeaveHistoryVO> leaveHistoryVO, String empcode);
	
	Flux<LeaveApprovalsVO> getAllLeaveForApprover(String empCode);
	
	Flux<LeaveApprovalsVO> getAllCancelLeaveForApprover(String empCode);

	Flux<LeaveHistoryVO> getAllLeaveForApproverWithPendingAndApprovedStatus(String empCode);
	
	Flux<LeaveApprovalsVO> approveCancelLeave(List<LeaveApprovalsVO> leaveHistoryVO, String empcode);
	
	Flux<LeaveApprovalsVO> rejectCancelLeave(List<LeaveApprovalsVO> leaveHistoryVO, String empcode);

	Flux<LeaveApprovalsVO> approveLeave(List<LeaveApprovalsVO> leaveHistoryVO, String empcode, String role);
	
	Flux<LeaveApprovalsVO> rejectLeave(List<LeaveApprovalsVO> leaveHistoryVO, String empcode, String role);

	public Mono<LeaveResponse> getAllLeavesAndWfhOfUser(String empCode, DatesRangeVO datesRangeVO);

	public Flux<LeaveResponse> getAllLeavesAndWfhForManager(String empCode, DatesRangeVO datesRangeVO);

	public Flux<LtsColorMasterVO> getAllColorCodesOfStatus();
}
