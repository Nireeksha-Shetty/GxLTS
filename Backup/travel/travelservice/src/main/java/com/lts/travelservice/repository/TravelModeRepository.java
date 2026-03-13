package com.lts.travelservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;

import com.lts.travelservice.entity.TravelMode;

import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

@Repository
public interface TravelModeRepository extends ReactiveCrudRepository<TravelMode, Integer> {

}
