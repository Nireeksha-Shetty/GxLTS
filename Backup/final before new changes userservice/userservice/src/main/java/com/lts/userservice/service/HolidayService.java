package com.lts.userservice.service;

import org.springframework.http.ResponseEntity;

import com.lts.userservice.domain.Response;
import com.lts.userservice.modal.HolidayVO;
import com.lts.userservice.modal.LocationVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface HolidayService {

	public Mono<HolidayVO> addHoliday(HolidayVO holidayVO);

	public Flux<LocationVO> getAllLocations();
	
	public Flux<HolidayVO> getAllHoliday();
	
	public Flux<HolidayVO> getHolidaysByLocation(String location);
	
	public Flux<HolidayVO> getHolidaysWithLocations();

	public Mono<HolidayVO> updateHoliday(HolidayVO holidayVO);

	public Mono<HolidayVO> deleteHoliday(HolidayVO holidayVO);

}
