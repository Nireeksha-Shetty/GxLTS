package com.lts.userservice.controller;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lts.userservice.domain.Response;
import com.lts.userservice.modal.DisplayModeVO;
import com.lts.userservice.service.DisplayModeService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/displayMode")
//@CrossOrigin("*")
public class DisplayModeController {
	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

	@Autowired
	DisplayModeService displayService;

	@PutMapping("/updateDisplayMode/{username}")
	public Mono<ResponseEntity<Response>> updateDisplayMode(@RequestBody DisplayModeVO displayModeVO,
															@PathVariable("username") String username) {
		LOGGER.info("DisplayModeController : updateDisplayMode Start");

		return displayService.updateDisplayMode(displayModeVO, username)
				.map(displayMode -> ResponseEntity.ok(
						Response.success(HttpStatus.OK.value(), "updateDisplayMode sent successfully", displayMode)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send updateDisplayMode")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send updateDisplayMode");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getMode/{username}")
	public Mono<ResponseEntity<Response>> getDisplayMode(@PathVariable("username") String username) {
		LOGGER.info("DisplayModeController : getDisplayMode Start");

		return displayService.getDisplayMode(username)
				.map(displayMode -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getDisplayMode sent successfully", displayMode)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getDisplayMode")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getDisplayMode");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

}
