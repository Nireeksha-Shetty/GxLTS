package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.entity.CycleMaster;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LopConfig;

import reactor.core.publisher.Mono;

@Repository
public interface CycleMasterRepository extends ReactiveCrudRepository<CycleMaster, Integer> {
	
	Mono<CycleMaster> findByCycleName(String cycleName);

}




