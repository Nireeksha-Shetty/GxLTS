package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.NegetiveLeaveConfig;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface NegetiveLeaveConfigRepository extends ReactiveCrudRepository<NegetiveLeaveConfig, Integer> {

	Mono<NegetiveLeaveConfig> findByLeaveIdAndRoleId(Integer leaveId, Integer roleId);

}
