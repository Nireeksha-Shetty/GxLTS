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
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;
import com.galaxe.lts.LeaveService.service.LeaveSubCategoryMasterService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.apache.logging.log4j.LogManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/leave")
//@CrossOrigin("*")
public class LeaveSubCategoryController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	LeaveSubCategoryMasterService leaveSubCategoryMasterService;
	
	@PostMapping("/add-leave-sub-category/{empCode}")
	public Mono<APIResponse> addLeaveSubCategory(@RequestBody LeaveSubCategoryMasterVO leaveSubCategoryMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveSubCategoryController: addLeaveSubCategory() Started");

	    return leaveSubCategoryMasterService.createLeaveSubCategory(leaveSubCategoryMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveSubCategoryController: addLeaveSubCategory() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add leave sub category"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveSubCategoryController: addLeaveSubCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	
	@PostMapping("/edit-leave-sub-category/{empCode}")
	public Mono<APIResponse> editLeaveSubCategory(@RequestBody LeaveSubCategoryMasterVO leaveSubCategoryMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveSubCategoryController: editLeaveSubCategory() Started");

	    return leaveSubCategoryMasterService.editLeaveSubCategory(leaveSubCategoryMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveSubCategoryController: editLeaveSubCategory() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to edit leave sub category"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveSubCategoryController: editLeaveSubCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	@PostMapping("/delete-leave-sub-category/{empCode}")
	public Mono<APIResponse> deleteLeaveSubCategory(@RequestBody LeaveSubCategoryMasterVO leaveSubCategoryMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveSubCategoryController: deleteLeaveSubCategory() Started");

	    return leaveSubCategoryMasterService.deleteLeaveSubCategory(leaveSubCategoryMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveSubCategoryController: deleteLeaveSubCategory() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to delete leave sub category"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveSubCategoryController: deleteLeaveSubCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	@GetMapping("/get-all-leave-sub-category")
	public Mono<APIResponse> getAllLeaveSubCategory() {
	    LOGGER.info("LeaveSubCategoryController: getAllLeaveSubCategory() Started");

	    return leaveSubCategoryMasterService.getAllLeaveSubCategory().collectList()
	            .map(response -> {
	                LOGGER.info("LeaveSubCategoryController: getAllLeaveSubCategory() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave sub categories retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave sub categories"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveSubCategoryController: getAllLeaveSubCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-leave-sub-category-by-category/{categoryId}")
	public Mono<APIResponse> getAllLeaveSubCategoryBuCategory(@PathVariable("categoryId") Integer categoryId) {
	    LOGGER.info("LeaveSubCategoryController: getAllLeaveSubCategoryBuCategory() Started");

	    return leaveSubCategoryMasterService.getAllLeaveSubCategoryByCategory(categoryId).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveSubCategoryController: getAllLeaveSubCategoryBuCategory() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave sub categories retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave sub categories"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveSubCategoryController: getAllLeaveSubCategoryBuCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-general-leave")
	public Mono<APIResponse> getAllGeneralLeave() {
	    LOGGER.info("LeaveSubCategoryController: getAllGeneralLeave() Started");

	    return leaveSubCategoryMasterService.getAllGeneralLeave().collectList()
	            .map(response -> {
	                LOGGER.info("LeaveSubCategoryController: getAllGeneralLeave() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "General leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve general leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveSubCategoryController: getAllGeneralLeave() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	
	@GetMapping("/get-all-special-leave")
	public Mono<APIResponse> getAllSpecialLeave() {
	    LOGGER.info("LeaveSubCategoryController: getAllSpecialLeave() Started");

	    return leaveSubCategoryMasterService.getAllSpecialLeave().collectList()
	            .map(response -> {
	                LOGGER.info("LeaveSubCategoryController: getAllSpecialLeave() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Special leaves retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve special leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveSubCategoryController: getAllSpecialLeave() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	
}
