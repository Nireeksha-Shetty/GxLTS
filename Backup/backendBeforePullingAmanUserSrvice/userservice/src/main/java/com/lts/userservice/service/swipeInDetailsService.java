package com.lts.userservice.service;

import java.time.LocalDate;

import com.lts.userservice.domain.SwipeInDetails;

import reactor.core.publisher.Flux;

public interface swipeInDetailsService {

	public Flux<SwipeInDetails> getSwipeInDetailsForUserMonth(Integer userId, LocalDate startDate, LocalDate endDate);
}
