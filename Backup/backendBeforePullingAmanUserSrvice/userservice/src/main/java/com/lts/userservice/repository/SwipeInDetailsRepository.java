package com.lts.userservice.repository;

import java.time.LocalDate;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.SwipeInDetails;

import reactor.core.publisher.Flux;

@Repository
public interface SwipeInDetailsRepository extends ReactiveCrudRepository<SwipeInDetails, Integer> {
	
    Flux<SwipeInDetails> findByUserIdAndSwipeDateBetween(Integer userId, LocalDate startDate, LocalDate endDate);

}
