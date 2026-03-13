package com.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.LeaveService.domain.LeaveTypeLimits;
import com.lts.LeaveService.modal.LeaveTypeLimitsVO;

import reactor.core.publisher.Mono;

@Repository
public interface LeaveTypeLimitsRepository extends ReactiveCrudRepository<LeaveTypeLimits, Integer> {

	Mono<LeaveTypeLimits> findByLeaveTypeId(Integer id);

}
