package com.galaxe.lts.LeaveService.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.APIResponse;
import com.galaxe.lts.LeaveService.service.StatusMasterService;
import com.galaxe.lts.LeaveService.service.UserService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
// @CrossOrigin("*")
public class UserController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	UserService userService;
	
	@GetMapping("/get-all-Office-Location")
	public Mono<APIResponse> getAllOfficeLocation() {
	    LOGGER.info("UserController: getAllOfficeLocation() Started");

	    return userService.getAllOfficeLocation().collectList()
	            .map(response -> {
	                LOGGER.info("UserController: getAllOfficeLocation() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Office location retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve office location"))
	            .onErrorResume(exception -> {
	                LOGGER.error("UserController: getAllOfficeLocation() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	@GetMapping("/get-all-department")
	public Mono<APIResponse> getAllDepartment() {
	    LOGGER.info("UserController: getAllDepartment() Started");

	    return userService.getAllDepartment().collectList()
	            .map(response -> {
	                LOGGER.info("UserController: getAllDepartment() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Department retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve department"))
	            .onErrorResume(exception -> {
	                LOGGER.error("UserController: getAllDepartment() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-role")
	public Mono<APIResponse> getAllRole() {
	    LOGGER.info("UserController: getAllRole() Started");

	    return userService.getAllRole().collectList()
	            .map(response -> {
	                LOGGER.info("UserController: getAllRole() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Role retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve role"))
	            .onErrorResume(exception -> {
	                LOGGER.error("UserController: getAllRole() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

}
