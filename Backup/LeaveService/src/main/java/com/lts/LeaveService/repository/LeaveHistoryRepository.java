package com.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.LeaveService.domain.LeaveHistoryVO;
import com.lts.LeaveService.entity.LeaveHistory;
import com.lts.LeaveService.entity.LeaveLimit;

import reactor.core.publisher.Mono;

@Repository
public interface LeaveHistoryRepository extends ReactiveCrudRepository<LeaveHistory, Integer> {

	Mono<LeaveHistory> findByUserIdAndLeaveId(Integer userId, Integer leaveId);

}

