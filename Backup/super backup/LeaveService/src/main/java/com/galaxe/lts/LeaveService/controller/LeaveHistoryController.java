package com.galaxe.lts.LeaveService.controller;

import java.util.List;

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
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveLimitVO;
import com.galaxe.lts.LeaveService.service.LeaveHistoryService;
import com.galaxe.lts.LeaveService.service.LeaveLimitService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
// @CrossOrigin("*")
public class LeaveHistoryController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	LeaveHistoryService leaveHistoryService;

	@PostMapping("/add-leave/{empCode}/{roleName}")
	public Mono<APIResponse> addLeave(@RequestBody LeaveHistoryVO leaveHistoryVO, @PathVariable("empCode") String empCode, @PathVariable("roleName") String roleName) {
	    LOGGER.info("LeaveHistoryController: addLeave() Started");

	    return leaveHistoryService.addLeave(leaveHistoryVO, empCode, roleName)
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: addLeave() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: addLeave() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	
	
	@PostMapping("/add-negetive-leave/{empCode}/{roleName}")
	public Mono<APIResponse> addNegetiveLeave(@RequestBody LeaveHistoryVO leaveHistoryVO, @PathVariable("empCode") String empCode, @PathVariable("roleName") String roleName) {
	    LOGGER.info("LeaveHistoryController: addNegetiveLeave() Started");

	    return leaveHistoryService.addNegetiveLeave(leaveHistoryVO, empCode, roleName)
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: addNegetiveLeave() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add negetive leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: addNegetiveLeave() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/cancel-leave/{empCode}")
	public Mono<APIResponse> cancelLeave(@RequestBody List<LeaveHistoryVO> leaveHistoryVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: cancelLeave() Started");

	    return leaveHistoryService.cancelLeave(leaveHistoryVO, empCode)
	            .collectList()
	            .flatMap(responseList -> {
	                if (responseList.isEmpty()) {
	                    return Mono.just(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to cancel leave"));
	                } else {
	                    LOGGER.info("LeaveHistoryController: cancelLeave() Completed");
	                    return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave(s) canceled successfully", responseList));
	                }
	            })
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: cancelLeave() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-leave-of-user/{empCode}")
	public Mono<APIResponse> getAllLeaveOfUser(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: getAllLeaveOfUser() Started");

	    return leaveHistoryService.getAllLeaveOfUser(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: getAllLeaveOfUser() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: getAllLeaveOfUser() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}



}
