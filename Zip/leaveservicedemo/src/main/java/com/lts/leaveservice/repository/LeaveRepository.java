package com.lts.leaveservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.leaveservice.domain.Leave;

@Repository
public interface LeaveRepository extends ReactiveCrudRepository<Leave, Integer> {
	
}
