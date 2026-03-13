package com.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.LeaveService.domain.LeaveCategory;

@Repository
public interface LeaveCategoryRepository extends ReactiveCrudRepository<LeaveCategory, Integer> {
	
}
