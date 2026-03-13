package com.lts.leaveservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.leaveservice.domain.LeaveCategory;
import com.lts.leaveservice.modal.LeaveCategoryVO;

@Repository
public interface LeaveCategoryRepository extends ReactiveCrudRepository<LeaveCategory, Integer> {
	
}
