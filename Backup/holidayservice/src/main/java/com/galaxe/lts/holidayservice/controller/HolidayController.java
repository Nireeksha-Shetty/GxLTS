package com.galaxe.lts.holidayservice.controller;

import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.galaxe.lts.holidayservice.HolidayserviceApplication;
import com.galaxe.lts.holidayservice.domain.APIResponse;
import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.service.HolidayService;

import reactor.core.publisher.Mono;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/holiday")
 @CrossOrigin("*")
public class HolidayController {
	
	private final static Logger LOGGER = LoggerFactory.getLogger(HolidayserviceApplication.class);
	
	@Autowired
	HolidayService holidayService;

	@PostMapping("/add-holiday/{empCode}")
	public Mono<APIResponse> createHoliday(@RequestBody HolidayVO holidayVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("HolidayController: createHoliday() Started");

	    return holidayService.createHoliday(holidayVO, empCode)
	            .map(response -> {
	                LOGGER.info("HolidayController: createHoliday() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add holiday"))
	            .onErrorResume(exception -> {
	                LOGGER.error("HolidayController: createHoliday() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/add-optional-holiday/{empCode}")
	public Mono<APIResponse> createOptionalHoliday(@RequestBody List<HolidayVO> holidayVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("HolidayController: createOptionalHoliday() Started");

	    return holidayService.createOptionalHoliday(holidayVO, empCode)
	            .map(response -> {
	                LOGGER.info("HolidayController: createOptionalHoliday() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add opyional holiday"))
	            .onErrorResume(exception -> {
	                LOGGER.error("HolidayController: createOptionalHoliday() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/update-holiday/{empCode}")
	public Mono<APIResponse> updateHoliday(@RequestBody HolidayVO holidayVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("HolidayController: updateHoliday() Started");

	    return holidayService.updateHoliday(holidayVO, empCode)
	            .map(response -> {
	                LOGGER.info("HolidayController: updateHoliday() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to update holiday"))
	            .onErrorResume(exception -> {
	                LOGGER.error("HolidayController: updateHoliday() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	
	@PostMapping("/delete-holiday/{empCode}")
	public Mono<APIResponse> deleteHoliday(@RequestBody HolidayVO holidayVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("HolidayController: deleteHoliday() Started");

	    return holidayService.deleteHoliday(holidayVO, empCode)
	            .map(response -> {
	                LOGGER.info("HolidayController: deleteHoliday() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to delete holiday"))
	            .onErrorResume(exception -> {
	                LOGGER.error("HolidayController: deleteHoliday() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	
	@GetMapping("/get-all-holiday")
	public Mono<APIResponse> getAllHoliday() {
	    LOGGER.info("HolidayController: getAllHoliday() Started");

	    return holidayService.getAllHoliday().collectList()
	            .map(response -> {
	                LOGGER.info("HolidayController: getAllHoliday() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve holiday"))
	            .onErrorResume(exception -> {
	                LOGGER.error("HolidayController: getAllHoliday() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

}
