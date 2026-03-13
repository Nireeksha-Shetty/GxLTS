package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;
import com.galaxe.lts.LeaveService.entity.LeaveLimit;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveHistoryRepository extends ReactiveCrudRepository<LeaveHistory, Integer> {

	Mono<LeaveHistory> findByUserIdAndLeaveId(Integer userId, Integer leaveId);

	Flux<LeaveHistory> findByUserId(Integer userId);

}

