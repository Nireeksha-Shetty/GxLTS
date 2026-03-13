package com.galaxe.lts.LeaveService.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.APIResponse;
import com.galaxe.lts.LeaveService.service.LeaveAllocationService;
import com.galaxe.lts.LeaveService.service.LeaveBalanceService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
//@CrossOrigin("*")
public class LeaveAllocationController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	LeaveAllocationService leaveAllocationService;
	
	@GetMapping("/get-leave-allocated/{empCode}")
	public Mono<APIResponse> getLeaveAllocationByEmpCode(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveAllocationController: getLeaveAllocationByEmpCode() Started");

	    return leaveAllocationService.getLeaveAllocationByEmpCode(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveAllocationController: getLeaveAllocationByEmpCode() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave allocation retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to get leave allocation"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveAllocationController: getLeaveAllocationByEmpCode() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-consumed-leave/{empCode}")
	public Mono<APIResponse> getAllLeaveConsumedByEmpCode(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveAllocationController: getAllLeaveConsumedByEmpCode() Started");

	    return leaveAllocationService.getAllLeaveConsumedByEmpCode(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveAllocationController: getAllLeaveConsumedByEmpCode() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave consumed retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to get leave consumed"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveAllocationController: getAllLeaveConsumedByEmpCode() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

}