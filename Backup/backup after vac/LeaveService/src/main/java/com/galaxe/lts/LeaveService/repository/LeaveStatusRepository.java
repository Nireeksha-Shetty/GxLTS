package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;
import com.galaxe.lts.LeaveService.entity.LeaveLimit;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveStatusRepository extends ReactiveCrudRepository<LeaveStatus, Integer> {

	Flux<LeaveStatus> findByLeaveId(Integer leaveId);

	Flux<LeaveStatus> findByLeaveIdAndApproverLevel(Integer leaveId, Integer approverLevel);

	Flux<LeaveStatus> findByApproverIdAndStatusId(Integer approverId, Integer statusId);
	
	Flux<LeaveStatus> findByLeaveIdAndApproverId(Integer leaveId, Integer approverId);

	Flux<LeaveStatus> findByLeaveIdAndApproverIdOrApproverLevel(Integer leaveId, Integer approverId, Integer i);

}
