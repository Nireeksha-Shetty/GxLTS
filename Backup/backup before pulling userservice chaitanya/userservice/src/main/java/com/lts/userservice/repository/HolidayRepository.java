package com.lts.userservice.repository;

import java.time.LocalDate;

import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.Holiday;
import com.lts.userservice.modal.HolidayVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface HolidayRepository extends ReactiveCrudRepository<Holiday, Integer> {

	Flux<Holiday> findByHolidayReason(String holidayReason);
	
	Mono<Holiday> findByHolidayReasonAndHolidayDate(String holidayReason, LocalDate holidayDate);

	@Query("SELECT h.*, l.location " + "FROM HOLIDAY h " + "JOIN LOCATION_HOLIDAY lh ON h.id = lh.fk_holiday_id "
			+ "JOIN LOCATION l ON lh.fk_location_id = l.id")
	Flux<HolidayVO> findHolidaysWithLocations();

	@Query("SELECT h.* " + "FROM HOLIDAY h " + "JOIN LOCATION_HOLIDAY lh ON h.id = lh.fk_holiday_id "
			+ "JOIN LOCATION l ON lh.fk_location_id = l.id " + "WHERE l.location = :location")
	Flux<Holiday> findHolidaysByLocation(String location);
}
