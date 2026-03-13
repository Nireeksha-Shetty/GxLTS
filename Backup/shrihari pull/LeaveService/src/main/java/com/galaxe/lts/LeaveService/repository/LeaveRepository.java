package com.galaxe.lts.LeaveService.repository;
//package com.lts.LeaveService.repository;
//
//import java.time.LocalDate;
//
//import org.springframework.data.ldap.repository.Query;
//import org.springframework.data.repository.query.Param;
//import org.springframework.data.repository.reactive.ReactiveCrudRepository;
//import org.springframework.stereotype.Repository;
//
//import com.lts.LeaveService.domain.Leave;
//import com.lts.LeaveService.modal.LeaveCategoryVO;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//@Repository
//public interface LeaveRepository extends ReactiveCrudRepository<Leave, Integer> {
//
//	Flux<Leave> findByUserId(Integer id);
//
//	Flux<Leave> findByFromDateBetweenAndToDateBetweenAndApproverIdAndApproverStatus(LocalDate fromDate,
//			LocalDate toDate, LocalDate fromDate2, LocalDate toDate2, Integer managerId, int i);
//	
//	Flux<Leave> findByCreationDateBetweenAndApproverIdAndApproverStatus(LocalDate fromDate, LocalDate toDate, Integer approverId, Integer approverStatus);
//
//	Flux<Leave> findByApproverIdAndApproverStatus(Integer userId, Integer approverStatus);
//
//	Flux<Leave> findByApproverIdAndDelegateIdAndApproverStatus(Integer approverId, Integer delegateId, Integer approverStatus);
//
//	Flux<Leave> findByApproverIdAndApproverStatusAndStatus(Integer userId, Integer approverStatus, Integer status);
//
//	Flux<Leave> findByApproverIdAndDelegateIdAndApproverStatusAndStatus(Integer approverId,
//			Integer delegateId, Integer approverStatus, Integer status);
//
//	Flux<Leave> findByUserIdAndLeaveTypeId(Integer id, Integer leaveTypeId);
//
//}
