package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.entity.LeaveLimit;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;

import reactor.core.publisher.Mono;

@Repository
public interface LeaveStatusRepository extends ReactiveCrudRepository<LeaveStatus, Integer> {

	Mono<LeaveStatus> findByLeaveId(Integer leaveId);

}
