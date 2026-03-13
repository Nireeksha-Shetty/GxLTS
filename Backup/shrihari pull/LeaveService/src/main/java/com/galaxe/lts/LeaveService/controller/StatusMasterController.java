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
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.domain.StatusMasterVO;
import com.galaxe.lts.LeaveService.repository.StatusMasterRepository;
import com.galaxe.lts.LeaveService.service.NegetiveLeaveConfigService;
import com.galaxe.lts.LeaveService.service.StatusMasterService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
// @CrossOrigin("*")
public class StatusMasterController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	StatusMasterService statusMasterService;
	
	@PostMapping("/create-status/{empCode}")
	public Mono<APIResponse> createStatus(@RequestBody StatusMasterVO statusMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("StatusMasterController: createStatus() Started");

	    return statusMasterService.createStatus(statusMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("StatusMasterController: createStatus() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add status"))
	            .onErrorResume(exception -> {
	                LOGGER.error("StatusMasterController: createStatus() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/edit-satus/{empCode}")
	public Mono<APIResponse> editSatus(@RequestBody StatusMasterVO statusMasterVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("StatusMasterController: editSatus() Started");

	    return statusMasterService.editStatus(statusMasterVO, empCode)
	            .map(response -> {
	                LOGGER.info("StatusMasterController: editSatus() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to edit status"))
	            .onErrorResume(exception -> {
	                LOGGER.error("StatusMasterController: editSatus() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-status")
	public Mono<APIResponse> getAllStatus() {
	    LOGGER.info("StatusMasterController: getAllStatus() Started");

	    return statusMasterService.getAllStatus().collectList()
	            .map(response -> {
	                LOGGER.info("StatusMasterController: getAllStatus() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Status retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve status"))
	            .onErrorResume(exception -> {
	                LOGGER.error("StatusMasterController: getAllStatus() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-status-by-id/{statusId}")
	public Mono<APIResponse> getStatusById(@PathVariable ("statusId") Integer statusId) {
	    LOGGER.info("StatusMasterController: getStatusById() Started");

	    return statusMasterService.getStatusById(statusId)
	            .map(response -> {
	                LOGGER.info("StatusMasterController: getStatusById() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Status retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve status"))
	            .onErrorResume(exception -> {
	                LOGGER.error("StatusMasterController: getStatusById() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
}
