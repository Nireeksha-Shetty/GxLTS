package com.lts.userservice.controller;

import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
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
import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.repository.UserProfileRepository;
import com.lts.userservice.service.UserProfileService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/user")
@CrossOrigin("*")
public class UserProfileController {

	static final Logger log = LogManager.getLogger(UserProfileController.class);
	
	@Autowired
	UserProfileService userProfileService;
	
	@Autowired
	UserProfileRepository userRepository;
	
	
	@GetMapping("/getUserByName/{userName}")
	public Mono<ResponseEntity<Response>> getUserByName(@PathVariable("userName") String userName) {
		log.debug("MenuAccessController : getUserByName Start");

		return userProfileService.getUserProfileByUserName(userName).collectList()
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserByName sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserByName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
}
