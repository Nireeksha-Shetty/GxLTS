package com.galaxe.lts.holidayservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;
import com.galaxe.lts.holidayservice.entity.OptionalHoliday;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface OptionalHolidayRepository extends ReactiveCrudRepository<OptionalHoliday, Integer> {

	Flux<OptionalHoliday> findByHolidayId(Integer holidayId);

	Mono<OptionalHoliday> findByHolidayIdAndUserId(Integer holidayId, Integer userId);

	Flux<OptionalHoliday> findByUserId(Integer userId);

	Mono<Boolean> existsByUserId(Integer userId);
	
}
