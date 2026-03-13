package com.galaxe.lts.holidayservice.service;

import java.util.List;

import com.galaxe.lts.holidayservice.domain.HolidayLocationVO;
import com.galaxe.lts.holidayservice.domain.HolidayVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface HolidayService {

	
	Flux<HolidayLocationVO> getAllHolidayForUser(String empCode);
	
	
	
//	Flux<HolidayLocationVO> selectOptionalHolidayForUser(List<HolidayVO> holidayVOs, String empCode);

	Mono<HolidayVO> createHoliday(HolidayVO holidayVO, String empCode);

	Mono<HolidayVO> updateHoliday(HolidayVO holidayVO, String empCode);

	Mono<HolidayVO> deleteHoliday(HolidayVO holidayVO, String empCode);
	
	Flux<HolidayVO> getAllHoliday();
	
	Mono<HolidayVO> createOptionalHoliday(List<HolidayVO> holidayVOs, String empCode);
	
	Flux<HolidayVO> getAllOptionalHolidayForUser();


}
