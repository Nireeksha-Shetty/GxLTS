package com.lts.travelservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;

import com.lts.travelservice.entity.TravelStatus;

import reactor.core.publisher.Flux;

public interface TravelStatusRepository extends ReactiveCrudRepository<TravelStatus, Integer> {

    Flux<TravelStatus> findByTravelId(Integer travelId);


    Flux<TravelStatus> findByTravelIdAndApproverId(Integer id, Integer id1);

    Flux<TravelStatus> findByTravelIdAndApproverLevel(Integer id, Integer approverLevel);

    Flux<TravelStatus> findByApproverIdAndStatusId(Integer id, int i);
}
