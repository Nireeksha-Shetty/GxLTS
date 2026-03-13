package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveSubCategoryMasterRepository extends ReactiveCrudRepository<LeaveSubCategoryMaster, Integer> {

	Mono<LeaveSubCategoryMaster> findByLeaveSubCategory(String leaveSubCategory);

	Flux<LeaveSubCategoryMaster> findByLeaveCategoryId(Integer id);

	Mono<LeaveSubCategoryMaster> findByLeaveCategoryIdAndLeaveSubCategory(Integer leaveCategoryId,
			String leaveSubCategory);

}


