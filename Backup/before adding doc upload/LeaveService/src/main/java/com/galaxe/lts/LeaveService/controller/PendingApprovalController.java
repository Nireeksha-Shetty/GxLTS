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
import com.galaxe.lts.LeaveService.service.PendingApprovalService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
public class PendingApprovalController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	PendingApprovalService pendingApprovalService;
	
	@GetMapping("/get-all-pending-approvals/{empCode}")
	public Mono<APIResponse> getAllPendingApprovals(@PathVariable("empCode") String empCode) {
	    LOGGER.info("PendingApprovalController: getAllPendingApprovals() Started");

	    return pendingApprovalService.getAllPendingApprovals(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("PendingApprovalController: getAllPendingApprovals() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Pending Approvals retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to get Pending Approvals"))
	            .onErrorResume(exception -> {
	                LOGGER.error("PendingApprovalController: getAllPendingApprovals() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
}
