package com.galaxe.lts.holidayservice.repository;

import java.time.LocalDate;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import org.springframework.web.reactive.function.client.WebClient.Builder;

import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface HolidayRepository extends ReactiveCrudRepository<Holiday, Integer> {

	Mono<Holiday> findByHolidayName(String holidayName);
	
	Mono<Holiday> findByHolidayDate(LocalDate holidayDate);

	Flux<Holiday> findByIsOptional(boolean isOptional);
	
	Mono<Integer> countByIsOptionalFalse();

	Flux<Holiday> findByHolidayDateBetween(LocalDate fromDate, LocalDate toDate);

	Flux<Holiday> findByHolidayNameAndHolidayDateLessThanEqual(String holidayName, LocalDate toDate);
	
	Flux<Holiday> findByHolidayNameAndHolidayDateBetween(String holidayName, LocalDate fromDate, LocalDate toDate);

	Flux<Holiday> findByHolidayDateGreaterThanEqualAndHolidayDateLessThanEqual(LocalDate fromDate, LocalDate toDate);


}
