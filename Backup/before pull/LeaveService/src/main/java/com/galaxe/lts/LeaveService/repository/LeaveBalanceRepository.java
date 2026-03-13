package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveBalanceRepository extends ReactiveCrudRepository<LeaveBalance, Integer> {

	Mono<LeaveBalance> findByLeaveIdAndUserId(Integer leaveId, Integer userId);

	Flux<LeaveBalance> findByUserId(Integer userId);

	Mono<LeaveBalance> findByUserIdAndLeaveId(Integer userId, Integer leaveTypeId);

}

