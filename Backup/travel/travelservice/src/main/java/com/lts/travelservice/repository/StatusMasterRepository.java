package com.lts.travelservice.repository;

import com.lts.travelservice.entity.StatusMaster;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Mono;

@Repository
public interface StatusMasterRepository extends ReactiveCrudRepository<StatusMaster, Integer> {

	Mono<StatusMaster> findByStatusName(String statusName);

}
