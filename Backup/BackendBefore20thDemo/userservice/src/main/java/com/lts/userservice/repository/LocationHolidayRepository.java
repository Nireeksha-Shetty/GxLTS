package com.lts.userservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.LocationHoliday;

import reactor.core.publisher.Flux;
@Repository
public interface LocationHolidayRepository extends ReactiveCrudRepository<LocationHoliday, Integer> {
    Flux<LocationHoliday> findByFkHolidayId(Integer holidayId);

}
