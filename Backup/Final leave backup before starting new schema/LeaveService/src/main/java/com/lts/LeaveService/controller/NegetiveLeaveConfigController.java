package com.lts.LeaveService.controller;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.lts.LeaveService.LeaveServiceApplication;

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

import com.lts.LeaveService.modal.APIResponse;
import com.lts.LeaveService.modal.LeaveCategoryVO;
import com.lts.LeaveService.modal.LeaveTypeLimitsVO;
import com.lts.LeaveService.modal.LeaveTypeVO;
import com.lts.LeaveService.modal.LeaveVO;
import com.lts.LeaveService.modal.NegetiveLeaveConfigVO;
import com.lts.LeaveService.service.LeaveService;
import com.lts.LeaveService.service.NegetiveLeaveConfigService;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/negetive-leave-config")
// @CrossOrigin("*")
public class NegetiveLeaveConfigController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	NegetiveLeaveConfigService negetiveLeaveConfigService;
	
	@PostMapping("/createNegetiveLeaveConfig/{username}")
	public Mono<ResponseEntity<APIResponse>> createNegetiveLeaveConfig(@RequestBody NegetiveLeaveConfigVO negetiveLeaveConfigVO, @PathVariable("username") String username) {
		LOGGER.info("NegetiveLeaveConfigController : createNegetiveLeaveConfig() Started");

		return negetiveLeaveConfigService.createNegetiveLeaveConfig(negetiveLeaveConfigVO, username)
				.map(response -> ResponseEntity
						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Negetive leave config added successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to add negetive leave config")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/getAllNegetiveLeaveConfig")
	public Mono<APIResponse> getAllNegetiveLeaveConfig() {
		LOGGER.info("NegetiveLeaveConfigController : getAllNegetiveLeaveConfig() Started");
		
		return negetiveLeaveConfigService.getAllNegetiveLeaveConfig().collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Leave config found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No leave config found"));
	}
	
	@PostMapping("/editNegetiveLeaveConfig/{username}")
	public Mono<ResponseEntity<APIResponse>> editNegetiveLeaveConfig(@RequestBody NegetiveLeaveConfigVO negetiveLeaveConfigVO, @PathVariable("username") String username) {
		LOGGER.info("LeaveController : editNegetiveLeaveConfig() Started");

		return negetiveLeaveConfigService.editNegetiveLeaveConfig(negetiveLeaveConfigVO, username)
				.map(response -> ResponseEntity
						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Negetive leave config updated successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to update negetive leave config")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/getNegetiveLeaveConfig/{leaveId}/{roleId}")
	public Mono<ResponseEntity<APIResponse>> getNegetiveLeaveConfig(@PathVariable("leaveId") Integer leaveId, @PathVariable("roleId") Integer roleId) {
		LOGGER.info("LeaveController : getNegetiveLeaveConfig() Started");
		System.out.println("kjkjkjkj");
		return negetiveLeaveConfigService.getNegetiveLeaveLimit(leaveId, roleId)
				.map(response -> ResponseEntity
						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"getNegetiveLeaveConfig sent successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to send getNegetiveLeaveConfig")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
				});
	}

}
