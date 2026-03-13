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
import com.galaxe.lts.LeaveService.service.SystemConfigService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
//@CrossOrigin("*")
public class SystemConfigController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	SystemConfigService systemConfigService;
	
	@GetMapping("/get-leave-approval-constant/{moduleName}/{constantName}")
	public Mono<APIResponse> getByModuleNameAndConstantName(@PathVariable("moduleName") String moduleName, @PathVariable("constantName") String constantName) {
	    LOGGER.info("SystemConfigController: getAllLeaveCategory() Started");

	    return systemConfigService.getByModuleNameAndConstantName(moduleName, constantName)
	            .map(response -> {
	                LOGGER.info("SystemConfigController: getAllLeaveCategory() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Constant value retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve constant value"))
	            .onErrorResume(exception -> {
	                LOGGER.error("SystemConfigController: getAllLeaveCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

}
