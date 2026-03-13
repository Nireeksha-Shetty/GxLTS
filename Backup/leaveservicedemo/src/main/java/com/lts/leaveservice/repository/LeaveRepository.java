package com.lts.leaveservice.repository;

import org.reactivestreams.Publisher;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.leaveservice.domain.Leave;

import reactor.core.publisher.Flux;

@Repository
public interface LeaveRepository extends ReactiveCrudRepository<Leave, Integer> {

	Flux<Leave> findByUserId(Integer id);
	
}
