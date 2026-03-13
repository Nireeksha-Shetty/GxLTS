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
import com.galaxe.lts.LeaveService.domain.LeaveLimitVO;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.service.LeaveLimitService;
import com.galaxe.lts.LeaveService.service.NegetiveLeaveConfigService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
// @CrossOrigin("*")
public class LeaveLimitController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	LeaveLimitService leaveLimitService;
	
	@PostMapping("/create-leave-limit/{empCode}")
	public Mono<APIResponse> createLeaveLimit(@RequestBody LeaveLimitVO leaveLimitVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveLimitController: createLeaveLimit() Started");

	    return leaveLimitService.createLeaveLimit(leaveLimitVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveLimitController: createLeaveLimit() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to create leave limit"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveLimitController: createLeaveLimit() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/update-leave-limit/{empCode}")
	public Mono<APIResponse> updateLeaveLimit(@RequestBody LeaveLimitVO leaveLimitVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveLimitController: updateLeaveLimit() Started");

	    return leaveLimitService.updateLeaveLimit(leaveLimitVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveLimitController: updateLeaveLimit() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to update leave limit"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveLimitController: updateLeaveLimit() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-leave-limit")
	public Mono<APIResponse> getLeaveLimit() {
	    LOGGER.info("LeaveLimitController: getLeaveLimit() Started");

	    return leaveLimitService.getAllLeaveLimit().collectList()
	            .map(response -> {
	                LOGGER.info("LeaveLimitController: getLeaveLimit() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave limit retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave limit"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveLimitController: getLeaveLimit() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-leave-limit-of-user/{roleName}")
	public Mono<APIResponse> getLeaveLimitOfUser(@PathVariable("roleName") String roleName) {
	    LOGGER.info("LeaveLimitController: getLeaveLimitOfUser() Started");

	    return leaveLimitService.getLeaveLimitOfUser(roleName).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveLimitController: getLeaveLimitOfUser() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave limit retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave limit"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveLimitController: getLeaveLimitOfUser() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}


}
