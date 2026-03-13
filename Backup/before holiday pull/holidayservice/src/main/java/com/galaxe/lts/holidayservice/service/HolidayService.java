package com.galaxe.lts.holidayservice.service;

import java.util.List;

import com.galaxe.lts.holidayservice.domain.HolidayLocationVO;
import com.galaxe.lts.holidayservice.domain.HolidayVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface HolidayService {
	
	Mono<HolidayVO> createHoliday(HolidayVO holidayVO, String empCode);
	
	Flux<HolidayVO> getAllHoliday();
	
	Mono<HolidayVO> updateHoliday(HolidayVO holidayVO, String empCode);
	
	Flux<HolidayVO> getAllOptionalHolidayForAdmin();

	Flux<HolidayVO> getAllMandatoryHolidayForAdmin();
	
	Flux<HolidayVO> filterHoliday(HolidayVO holidayVO);
	
	Flux<HolidayVO> filterHolidayWithType(HolidayVO holidayVO);
	
	Flux<HolidayVO> filterHolidayWithoutType(HolidayVO holidayVO);
	
	Flux<HolidayVO> getAllOptionalHolidayForUser(String empCode);
	
	Flux<HolidayVO> getAllNonOptionalHolidayForUser(String empCode);
	
	Flux<HolidayVO> getAllHolidayForUserWithoutYear(String empCode);
	
	Flux<HolidayVO> getAllHolidayForUser(String empCode, Integer year);
	
	Mono<Boolean> isOptionalHolidaySelected(String empCode);
	
	Mono<Integer> getNumberOfOptionalHolidayToBeSelected(String empCode);

	Flux<HolidayVO> selectOptionalHolidayForUser(List<HolidayVO> holidayVOs, String empCode);

	Mono<HolidayVO> deleteHoliday(HolidayVO holidayVO, String empCode);







//	Flux<HolidayLocationVO> getAllHolidayForUser(String empCode);
//
//
//
//	
//	
//	Mono<HolidayVO> createOptionalHoliday(List<HolidayVO> holidayVOs, String empCode);
//	
//	Flux<HolidayVO> getAllOptionalHolidayForUser(String empCode);
//	
//	Flux<HolidayVO> getAllOptionalHolidayForAdmin();
//	
//	Flux<HolidayVO> getAllSelectedOptionalHolidayForUser(String empCode);
//
//	Flux<HolidayVO> getAllNonOptionalHolidayForUser();

}
