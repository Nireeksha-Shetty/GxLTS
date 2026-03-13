package com.lts.userservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.LeaveBalance;
import com.lts.userservice.modal.UserProfileVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveBalanceRepository extends ReactiveCrudRepository<LeaveBalance, Integer> {

    Mono<LeaveBalance> findByUserIdAndLeaveTypeId(Integer userId, Integer leaveTypeId);

	Flux<LeaveBalance> findByUserId(Integer userId);

}
