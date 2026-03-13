package com.galaxe.lts.holidayservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;
import com.galaxe.lts.holidayservice.entity.HolidayLocation;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface HolidayLocationRepository extends ReactiveCrudRepository<HolidayLocation, Integer> {

	Mono<Void> deleteByLocationId(Integer locationId);

	Mono<Void> deleteByHolidayId(Integer holidayId);

	Flux<HolidayLocation> findByHolidayId(Integer id);

	Flux<HolidayLocation> findByLocationId(Integer id);

}
