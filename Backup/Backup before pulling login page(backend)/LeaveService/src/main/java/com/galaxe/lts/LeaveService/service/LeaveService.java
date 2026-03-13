package com.galaxe.lts.LeaveService.service;
//package com.lts.LeaveService.service;
//
//import java.time.LocalDate;
//import java.util.List;
//
//import com.lts.LeaveService.modal.LeaveCategoryVO;
//import com.lts.LeaveService.modal.LeaveTypeLimitsVO;
//import com.lts.LeaveService.modal.LeaveTypeVO;
//import com.lts.LeaveService.modal.LeaveVO;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//public interface LeaveService {
//
//	Mono<LeaveCategoryVO> createLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName);
//
//	Mono<LeaveTypeVO> createLeaveType(LeaveTypeVO leaveTypeVO, String userName);
//	
//	Mono<LeaveCategoryVO> editLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName);
//
//	Mono<LeaveTypeVO> editLeaveType(LeaveTypeVO leaveTypeVO, String userName);
//	
//	Mono<LeaveCategoryVO> deleteLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName);
//
//	Mono<LeaveTypeVO> deleteLeaveType(LeaveTypeVO leaveTypeVO, String userName);
//	
//	Mono<LeaveTypeLimitsVO> updateLeaveTypeLimitBasedOnLeaveTypeId(LeaveTypeLimitsVO leaveTypeLimitsVO, String userName);
//
//	Mono<LeaveVO> addLeave(LeaveVO leaveVO);
//
//	Flux<LeaveVO> cancelLeave(List<LeaveVO> leaveVO);
//
//	Flux<LeaveCategoryVO> getAllLeaveCategory();
//
//	Flux<LeaveTypeVO> getAllLeaveType();
//	
//	Flux<LeaveTypeVO> getSpecificLeaveType();	
//	
//	Flux<LeaveTypeLimitsVO> getAllLeaveTypeLimit();
//	
//	Mono<LeaveTypeVO> getAllLeaveTypeById(Integer leaveTypeId);
//
//	Flux<LeaveTypeVO> getAllLeaveTypeByCategory(Integer categoryId);
//
//	Flux<LeaveVO> getAllLeaveOfUser(String userName);
//
//	Mono<Void> updateApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId, Integer delegateId);
//
//	Flux<LeaveVO> getAllLeaveForApproval(String userName);
//
//	Flux<LeaveVO> getAllLeaveForDelegateApproval(String userName);
//	
//	Flux<LeaveVO> getAllLeaveForCancellation(String userName);
//
//	Flux<LeaveVO> getAllLeaveForDelegateCancellation(String userName);
//
//	Flux<LeaveVO> approveLeave(List<LeaveVO> leaveVO);
//
//	Flux<LeaveVO> rejectLeave(List<LeaveVO> leaveVO);
//
//	Flux<LeaveVO> delegateApproveLeave(List<LeaveVO> leaveVO);
//
//	Flux<LeaveVO> delegateRejectLeave(List<LeaveVO> leaveVO);
//	
//	Flux<LeaveVO> approveCancel(List<LeaveVO> leaveVO);
//
//	Flux<LeaveVO> rejectCancel(List<LeaveVO> leaveVO);
//
//	Flux<LeaveVO> delegateApproveCancel(List<LeaveVO> leaveVO);
//
//	Flux<LeaveVO> delegateRejectCancel(List<LeaveVO> leaveVO);
//
//	Mono<LeaveVO> addNegetiveLeave(LeaveVO leaveVO, String role);
//
//}
