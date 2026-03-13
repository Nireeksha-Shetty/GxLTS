package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.domain.LeaveAllocationVO;
import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.entity.LeaveAllocation;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveAllocationRepository extends ReactiveCrudRepository<LeaveAllocation, Integer> {

	Flux<LeaveAllocation> findByUserId(Integer userId);

	Mono<LeaveAllocation> findByUserIdAndLeaveId(Integer userId, Integer leaveTypeId);

}
