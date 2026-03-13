package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.entity.LeaveLimit;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveLimitRepository extends ReactiveCrudRepository<LeaveLimit, Integer> {

//	Mono<LeaveLimit> findByLeaveId(Integer id);
	
	Flux<LeaveLimit> findByRoleId(Integer id);

	Mono<LeaveLimit> findByLeaveIdAndRoleId(Integer leaveId, Integer roleId);

}
