package com.galaxe.lts.holidayservice.service;

import java.util.List;

import org.springframework.http.codec.multipart.FilePart;
import org.springframework.web.multipart.MultipartFile;

import com.galaxe.lts.holidayservice.domain.AdminHolidayVO;
import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.domain.UserHolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface HolidayService {
	
	Mono<HolidayVO> createHoliday(HolidayVO holidayVO, String empCode);
	
	Flux<AdminHolidayVO> getAllHoliday();
	
	Mono<HolidayVO> updateHoliday(HolidayVO holidayVO, String empCode);
	
	Flux<AdminHolidayVO> getAllOptionalHolidayForAdmin();

	Flux<AdminHolidayVO> getAllMandatoryHolidayForAdmin();
	
	Flux<HolidayVO> filterHoliday(HolidayVO holidayVO);
	
	Flux<HolidayVO> filterHolidayWithType(HolidayVO holidayVO);
	
	Flux<HolidayVO> filterHolidayWithoutType(HolidayVO holidayVO);
	
	Flux<UserHolidayVO> getAllOptionalHolidayForUser(String empCode);
	
	Flux<HolidayVO> getAllNonOptionalHolidayForUser(String empCode);
	
	Flux<UserHolidayVO> getAllHolidayForUserWithoutYear(String empCode);
	
	Flux<UserHolidayVO> getAllHolidayForUser(String empCode, Integer year);
	
	Mono<Boolean> isOptionalHolidaySelected(String empCode);
	
	Mono<Integer> getNumberOfOptionalHolidayToBeSelected(String empCode);

	Flux<HolidayVO> selectOptionalHolidayForUser(List<HolidayVO> holidayVOs, String empCode);

	Mono<HolidayVO> deleteHoliday(HolidayVO holidayVO, String empCode);

	Mono<HolidayVO> uploadHoliday(FilePart filePart, String empCode, Integer year);

	Flux<UserHolidayVO> getAllFilteredHolidayForUser(String empCode, HolidayVO holidayVO);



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
