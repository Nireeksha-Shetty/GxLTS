package com.lts.userservice.controller;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lts.userservice.domain.Response;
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
		log.debug("UserProfileController : getUserByName Start");

		return userProfileService.getUserProfileByUserName(userName)
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserByName sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserByName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getUserByEmpCode/{empCode}")
	public Mono<ResponseEntity<Response>> getUserByEmpCode(@PathVariable("empCode") String empCode) {
		log.debug("UserProfileController : getUserByEmpCode Start");

		return userProfileService.getUserProfileByEmpCode(empCode)
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserByEmpCode sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserByEmpCode")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getUserById/{userId}")
	public Mono<ResponseEntity<Response>> getUserById(@PathVariable("userId") Integer userId) {
		log.debug("UserProfileController : getUserById Start");

		return userProfileService.getUserProfileByUserId(userId)
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserById sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserById")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getApprovingManagerByUserName/{username}")
	public Mono<ResponseEntity<Response>> getApprovingManagerByUserName(@PathVariable("username") String username) {
		log.debug("UserProfileController : getApprovingManagerByUserName Start");

		return userProfileService.getApprovingManagerByUserName(username).collectList()
				.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
						"getApprovingManagerByUserName sent successfully", menuVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
						Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getApprovingManagerByUserName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getApprovingDepartmentHeadByUserName/{username}")
	public Mono<ResponseEntity<Response>> getApprovingDepartmentHeadByUserName(
			@PathVariable("username") String username) {
		log.debug("UserProfileController : getApprovingDepartmentHeadByUserName Start");

		return userProfileService.getApprovingDepartmentHeadByUserName(username).collectList()
				.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
						"getApprovingDepartmentHeadByUserName sent successfully", menuVOList)))
				.defaultIfEmpty(
						ResponseEntity.status(HttpStatus.BAD_REQUEST)
								.body(Response.error(HttpStatus.BAD_REQUEST.value(),
										"Failed to send getApprovingDepartmentHeadByUserName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/deductEmployeeLeaveBalance/{userId}/{leaveTypeId}")
	public Mono<ResponseEntity<Response>> deductEmployeeLeaveBalance(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId) {
	    log.debug("MenuAccessController: deductEmployeeLeaveBalance Start");

	    return userProfileService.DeductEmployeeLeaveBalance(userId, leaveTypeId)
	            .then(Mono.just(ResponseEntity.ok(Response.success1(HttpStatus.OK.value()))))
	            .onErrorResume(exception -> {
	                return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                        .body(Response.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
	            });
	}

	@GetMapping("/addEmployeeLeaveBalance/{userId}/{leaveTypeId}")
	public Mono<ResponseEntity<Response>> addEmployeeLeaveBalance(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId) {
	    log.debug("MenuAccessController: addEmployeeLeaveBalance Start");

	    return userProfileService.AddEmployeeLeaveBalance(userId, leaveTypeId)
	            .then(Mono.just(ResponseEntity.ok(Response.success1(HttpStatus.OK.value()))))
	            .onErrorResume(exception -> {
	                return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                        .body(Response.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
	            });
	}

}
