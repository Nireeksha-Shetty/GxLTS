package com.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.LeaveService.domain.LeaveType;

import reactor.core.publisher.Flux;

@Repository
public interface LeaveTypeRepository extends ReactiveCrudRepository<LeaveType, Integer> {

		Flux<LeaveType> findByFkLeaveCategoryId(Integer categoryId);

}
