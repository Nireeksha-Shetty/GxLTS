package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.entity.StatusMaster;
import com.galaxe.lts.LeaveService.entity.SystemConfig;

import reactor.core.publisher.Mono;

@Repository
public interface SystemConfigRepository extends ReactiveCrudRepository<SystemConfig, Integer> {

	Mono<SystemConfig> findByModuleNameAndConstantName(String moduleName, String constantName);

}
