package com.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.LeaveService.domain.LeaveCategory;
import com.lts.LeaveService.domain.LeaveType;
import com.lts.LeaveService.domain.NegetiveLeaveConfig;

import reactor.core.publisher.Flux;

@Repository
public interface NegetiveLeaveConfigRepository extends ReactiveCrudRepository<NegetiveLeaveConfig, Integer> {

	Flux<NegetiveLeaveConfig> findByFkLeaveIdAndFkRoleId(Integer fkLeaveId, Integer fkRoleId);

	Flux<NegetiveLeaveConfig> findByFkLeaveId(Integer fkLeaveId);


}
