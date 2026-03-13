package com.galaxe.lts.LeaveService.controller;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.APIResponse;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.service.NegetiveLeaveConfigService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
// @CrossOrigin("*")
public class NegetiveLeaveConfigController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	NegetiveLeaveConfigService negetiveLeaveConfigService;
	
	
	@PostMapping("/create-negetive-leave-config/{empCode}")
	public Mono<APIResponse> createNegetiveLeaveConfig(@RequestBody NegetiveLeaveConfigVO negetiveLeaveConfigVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveClassificationMasterController: createNegetiveLeaveConfig() Started");

	    return negetiveLeaveConfigService.createNegetiveLeaveConfig(negetiveLeaveConfigVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: createNegetiveLeaveConfig() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add negetive leave config"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: createNegetiveLeaveConfig() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	
	@GetMapping("/get-all-negetive-leave-config")
	public Mono<APIResponse> getAllNegetiveLeaveConfig() {
	    LOGGER.info("LeaveClassificationMasterController: getAllNegetiveLeaveConfig() Started");

		return negetiveLeaveConfigService.getAllNegetiveLeaveConfig().collectList()
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: getAllNegetiveLeaveConfig() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Negetive leave config retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve negetive leave config"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: getAllNegetiveLeaveConfig() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	
	@PostMapping("/edit-negetive-leave-config/{empCode}")
	public Mono<APIResponse> editNegetiveLeaveConfig(@RequestBody NegetiveLeaveConfigVO negetiveLeaveConfigVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveClassificationMasterController: editNegetiveLeaveConfig() Started");

		return negetiveLeaveConfigService.editNegetiveLeaveConfig(negetiveLeaveConfigVO, empCode)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: editNegetiveLeaveConfig() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to edit negetive leave config"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: editNegetiveLeaveConfig() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-negetive-leave-config/{leaveId}/{roleId}")
	public Mono<APIResponse> getNegetiveLeaveConfig(@PathVariable("leaveId") Integer leaveId, @PathVariable("roleId") Integer roleId) {
	    LOGGER.info("LeaveClassificationMasterController: getNegetiveLeaveConfig() Started");

		return negetiveLeaveConfigService.getNegetiveLeaveLimit(leaveId, roleId)
	            .map(response -> {
	                LOGGER.info("LeaveClassificationMasterController: getNegetiveLeaveConfig() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Negetive leave config retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve negetive leave config"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveClassificationMasterController: getNegetiveLeaveConfig() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}

}
