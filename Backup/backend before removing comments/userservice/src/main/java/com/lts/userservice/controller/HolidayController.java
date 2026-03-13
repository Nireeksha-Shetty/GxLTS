package com.lts.userservice.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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
@CrossOrigin("*")
public class HolidayController {

	@Autowired
	HolidayService holidayService;

	@PostMapping("/add-holiday")
	public Mono<ResponseEntity<Response>> addHoliday(@RequestBody HolidayVO holidayVO) {
		return holidayService.addHoliday(holidayVO)
				.map(response -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "Holiday created successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to create Holiday")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/get-all-locations")
	public Mono<Response> getAllLocations() {
		return holidayService.getAllLocations().collectList()
				.map(travelModes -> Response.success(HttpStatus.OK.value(), "Locations Found", travelModes))
				.defaultIfEmpty(Response.error(HttpStatus.NOT_FOUND.value(), " No Locations Found"));
	}

	@GetMapping("/get-all-holidays")
	public Mono<Response> getAllHolidays() {
		return holidayService.getHolidaysWithLocations().collectList()
				.map(travelModes -> Response.success(HttpStatus.OK.value(), "Holidays Found", travelModes))
				.defaultIfEmpty(Response.error(HttpStatus.NOT_FOUND.value(), " No Holidays Found"));
	}

//	@GetMapping("/get-holidays-by-location/{location}")
//	public Mono<Response> getHolidaysByLocation(@PathVariable String location) {
//		return holidayService.getHolidaysByLocation(location).collectList().flatMapMany(holidays -> {
//			if (!holidays.isEmpty()) {
//				return Flux.just(Response.success(HttpStatus.OK.value(), "Holidays Found", holidays));
//			} else {
//				return Flux.just(Response.error(HttpStatus.NOT_FOUND.value(), "No Holidays Found"));
//			}
//		});
//	}
	@GetMapping("/get-holidays-by-location/{location}")
	public Mono<Response> getHolidaysByLocation(@PathVariable String location) {
		return holidayService.getHolidaysByLocation(location).collectList()
				.map(travelModes -> Response.success(HttpStatus.OK.value(), "Holidays Found", travelModes))
				.defaultIfEmpty(Response.error(HttpStatus.NOT_FOUND.value(), " No Holidays Found"));
	}
}
