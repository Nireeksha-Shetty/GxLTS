package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.domain.StatusMasterVO;
import com.galaxe.lts.LeaveService.entity.NegetiveLeaveConfig;
import com.galaxe.lts.LeaveService.entity.StatusMaster;

import reactor.core.publisher.Mono;

@Repository
public interface StatusMasterRepository extends ReactiveCrudRepository<StatusMaster, Integer> {

	Mono<StatusMaster> findByStatusName(String statusName);

}
