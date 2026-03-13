package com.galaxe.lts.LeaveService.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import reactor.core.publisher.Mono;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.APIResponse;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.apache.logging.log4j.LogManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/leave")
//@CrossOrigin("*")
public class LeaveCategoryMasterController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	LeaveCategoryMasterService leaveCategoryMasterService;
	
	@PostMapping("/add-leave-category/{empCode}")
	public Mono<APIResponse> addLeaveCategory(@RequestBody LeaveCategoryMasterVO leaveCategoryMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveClassificationMasterController: addLeaveCategory() Started");

	    return leaveCategoryMasterService.createLeaveCategory(leaveCategoryMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: addLeaveCategory() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add leave category"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: addLeaveCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	
	@PostMapping("/edit-leave-category/{empCode}")
	public Mono<APIResponse> editLeaveCategory(@RequestBody LeaveCategoryMasterVO leaveCategoryMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveClassificationMasterController: editLeaveCategory() Started");

	    return leaveCategoryMasterService.editLeaveCategory(leaveCategoryMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: editLeaveCategory() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to edit leave category"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: editLeaveCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	@PostMapping("/delete-leave-category/{empCode}")
	public Mono<APIResponse> deleteLeaveCategory(@RequestBody LeaveCategoryMasterVO leaveCategoryMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveClassificationMasterController: deleteLeaveCategory() Started");

	    return leaveCategoryMasterService.deleteLeaveCategory(leaveCategoryMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: deleteLeaveCategory() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave category deleted successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to delete leave category"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: deleteLeaveCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	@GetMapping("/get-all-leave-category")
	public Mono<APIResponse> getAllLeaveCategory() {
	    LOGGER.info("LeaveClassificationMasterController: getAllLeaveCategory() Started");

	    return leaveCategoryMasterService.getAllLeaveCategory().collectList()
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: getAllLeaveCategory() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave categories retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave categories"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: getAllLeaveCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	
}
