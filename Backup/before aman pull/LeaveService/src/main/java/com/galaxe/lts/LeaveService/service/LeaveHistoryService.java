package com.galaxe.lts.LeaveService.service;

import java.util.List;

import com.galaxe.lts.LeaveService.domain.*;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveHistoryService {

	Mono<LeaveHistoryVO> addLeave(LeaveHistoryVO LeaveHistoryVO, String empCode, String role);

	Mono<LeaveHistoryVO> addNegetiveLeave(LeaveHistoryVO leaveHistoryVO, String empCode, String role);
	
	Flux<LeaveHistoryVO> cancelLeave(List<LeaveHistoryVO> leaveHistoryVOList, String empcode);
	
	Flux<LeaveHistoryVO> getAllLeaveOfUserForCancellation(String empcode);
	
	Flux<LeaveHistoryVO> getAllLeaveOfUser(String empcode);
	
	Flux<LeaveStatusVO> getAllLeaveStatusBasedOnLeaveId(Integer id);
	
	Flux<LeaveHistoryVO> getAllLeaveOfUserWithApproverDetails(String empcode);

	Flux<LeaveHistoryVO> filterLeaveOfUser(LeaveHistoryVO leaveHistoryVO, String empcode);
		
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
	
	Flux<LeaveHistoryVO> getAllLeaveForApprover(String empCode);
	
	Flux<LeaveHistoryVO> getAllCancelLeaveForApprover(String empCode);

	Flux<LeaveHistoryVO> getAllLeaveForApproverWithPendingAndApprovedStatus(String empCode);
	
	Flux<LeaveHistoryVO> approveCancelLeave(List<LeaveHistoryVO> leaveHistoryVO, String empcode);
	
	Flux<LeaveHistoryVO> rejectCancelLeave(List<LeaveHistoryVO> leaveHistoryVO, String empcode);

	Flux<LeaveHistoryVO> approveLeave(List<LeaveHistoryVO> leaveHistoryVO, String empcode, String role);
	
	Flux<LeaveHistoryVO> rejectLeave(List<LeaveHistoryVO> leaveHistoryVO, String empcode, String role);

	public Mono<LeaveResponse> getAllLeavesAndWfhOfUser(String empCode, DatesRangeVO datesRangeVO);

	public Flux<LeaveResponse> getAllLeavesAndWfhForManager(String empCode, DatesRangeVO datesRangeVO);

	public Flux<LtsColorMasterVO> getAllColorCodesOfStatus();
}
