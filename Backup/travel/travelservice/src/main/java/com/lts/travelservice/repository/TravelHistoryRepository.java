package com.lts.travelservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;

import com.lts.travelservice.entity.TravelHistory;

import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

import java.time.LocalDate;

@Repository
public interface TravelHistoryRepository extends ReactiveCrudRepository<TravelHistory, Integer> {

    Flux<TravelHistory> findByUserId(Integer userId);

    Flux<TravelHistory> findByUserIdAndToDateLessThanEqual(Integer id, LocalDate toDate);

    Flux<TravelHistory> findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(Integer id, LocalDate fromDate, LocalDate localDate);

}
