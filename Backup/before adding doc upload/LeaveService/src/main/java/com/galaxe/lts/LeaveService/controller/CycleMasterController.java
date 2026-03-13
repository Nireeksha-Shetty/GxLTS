package com.galaxe.lts.LeaveService.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.HttpStatus;
import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.APIResponse;
import com.galaxe.lts.LeaveService.domain.CycleMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.service.CompOffHistoryService;
import com.galaxe.lts.LeaveService.service.CycleMasterService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
// @CrossOrigin("*")
public class CycleMasterController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	CycleMasterService cycleMasterService;
	
	@PostMapping("/add-lop-cycle/{empCode}")
	public Mono<APIResponse> createLopCycle(@RequestBody CycleMasterVO cycleMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("CycleMasterController: addLeaveCategory() Started");

	    return cycleMasterService.createLopCycle(cycleMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: addLeaveCategory() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add lop cycle"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CycleMasterController: addLeaveCategory() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

	
	@PostMapping("/edit-lop-cycle/{empCode}")
	public Mono<APIResponse> editLopCycle(@RequestBody CycleMasterVO cycleMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("CycleMasterController: editLopCycle() Started");

	    return cycleMasterService.editLopCycle(cycleMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: editLeaveCategory() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to edit lop cycle"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CycleMasterController: editLopCycle() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/delete-lop-cycle/{empCode}")
	public Mono<APIResponse> deleteLopCycle(@RequestBody CycleMasterVO cycleMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveClassificationMasterController: deleteLopCycle() Started");

	    return cycleMasterService.deleteLopCycle(cycleMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: deleteLopCycle() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "LOP cycle deleted successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to delete LOP cycle"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: deleteLopCycle() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));              
	            });
	}
	
	@GetMapping("/get-lop-cycle")
	public Mono<APIResponse> getAllLopCycle() {
	    LOGGER.info("CycleMasterController: getAllLopCycle() Started");

	    return cycleMasterService.getAllLopCycle().collectList()
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: getAllLopCycle() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "LOP cycle retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve LOP cycle"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CycleMasterController: getAllLopCycle() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

}
