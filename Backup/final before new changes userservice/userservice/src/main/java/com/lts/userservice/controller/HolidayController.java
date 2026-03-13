package com.lts.userservice.controller;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lts.userservice.domain.Response;
import com.lts.userservice.modal.HolidayVO;
import com.lts.userservice.service.HolidayService;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/holiday")
//@CrossOrigin("*")
public class HolidayController {

	@Autowired
	HolidayService holidayService;
	private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

	@PostMapping("/add-holiday")
	public Mono<ResponseEntity<Response>> addHoliday(@RequestBody HolidayVO holidayVO) {
		LOGGER.info("HolidayController : addHoliday Start");
		return holidayService.addHoliday(holidayVO)
				.map(response -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "Holiday created successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to create Holiday")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to create Holiday");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/get-all-locations")
	public Mono<Response> getAllLocations() {
		LOGGER.info("HolidayController : getAllLocations Start");
		return holidayService.getAllLocations().collectList()
				.map(travelModes -> Response.success(HttpStatus.OK.value(), "Locations Found", travelModes))
				.defaultIfEmpty(Response.error(HttpStatus.NOT_FOUND.value(), " No Locations Found"));
	}

	@GetMapping("/get-all-holidays")
	public Mono<Response> getAllHolidays() {
		LOGGER.info("Started getAllHolidays");
		return holidayService.getHolidaysWithLocations().collectList()
				.map(travelModes -> Response.success(HttpStatus.OK.value(), "Holidays Found", travelModes))
				.defaultIfEmpty(Response.error(HttpStatus.NOT_FOUND.value(), " No Holidays Found"));
	}

	@GetMapping("/get-holidays-by-location/{location}")
	public Mono<Response> getHolidaysByLocation(@PathVariable String location) {
//		LOGGER.info("HolidayController : getHolidaysByLocation Start");
		return holidayService.getHolidaysByLocation(location).collectList()
				.map(travelModes -> Response.success(HttpStatus.OK.value(), "Holidays Found", travelModes))
				.defaultIfEmpty(Response.error(HttpStatus.NOT_FOUND.value(), " No Holidays Found"));
	}
	
	@PutMapping("update-holiday")
	public Mono<ResponseEntity<Response>> updateHoliday(@RequestBody HolidayVO holidayVO){
		LOGGER.info("HolidayController : updateHoliday Start");
		return holidayService.updateHoliday(holidayVO)
				.map(response -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "Holiday Updated Successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to update Holiday")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				}); 
	}
	
	@PutMapping("delete-holiday")
	public Mono<ResponseEntity<Response>> deleteHoliday(@RequestBody HolidayVO holidayVO){
		LOGGER.info("HolidayController : deleteHoliday Start");
		return holidayService.deleteHoliday(holidayVO)
				.map(response -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "Holiday Deleted Successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to delete Holiday")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				}); 
	}
}
