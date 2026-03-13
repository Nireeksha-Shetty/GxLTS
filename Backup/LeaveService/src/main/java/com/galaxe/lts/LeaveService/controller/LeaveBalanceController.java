package com.galaxe.lts.LeaveService.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.APIResponse;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.service.LeaveBalanceService;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
//@CrossOrigin("*")
public class LeaveBalanceController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	LeaveBalanceService leaveBalanceService;
	
	@GetMapping("/get-leave-balance/{empCode}")
	public Mono<APIResponse> getLeaveBalance(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveBalanceController: getLeaveBalance() Started");

	    return leaveBalanceService.getLeaveBalanceByEmpCode(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveBalanceController: getLeaveBalance() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave balance retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to get leave balance"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveBalanceController: getLeaveBalance() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

}
