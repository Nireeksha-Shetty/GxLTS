package com.lts.travelservice.repository;

import com.lts.travelservice.entity.TravelLocation;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;


public interface TravelLocationRepository extends ReactiveCrudRepository<TravelLocation, Integer> {


}
