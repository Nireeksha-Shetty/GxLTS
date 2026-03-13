package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import org.springframework.web.reactive.function.client.WebClient.Builder;

import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.entity.CompOffStatus;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface CompOffStatusRepository extends ReactiveCrudRepository<CompOffStatus, Integer> {

	Flux<CompOffStatus> findByCompOffId(Integer compOffId);

	Flux<CompOffStatus> findByCompOffIdAndStatusIdNot(Integer compOffId, int i);

	Flux<CompOffStatus> findByApproverIdAndStatusId(Integer approverId, Integer statusId);

	Flux<CompOffStatus> findByCompOffIdAndApproverId(Integer compOffId, Integer approverId);

	Flux<CompOffStatus>  findByCompOffIdAndApproverLevel(Integer compOffId, Integer approverLevel);

}
