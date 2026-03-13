package com.galaxe.lts.LeaveService.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.APIResponse;
import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.service.CompOffHistoryService;
import com.galaxe.lts.LeaveService.service.LeaveHistoryService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
// @CrossOrigin("*")
public class CompOffHistoryController {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	CompOffHistoryService compOffHistoryService;

	@PostMapping("/add-compOff/{empCode}")
	public Mono<APIResponse> applyCompOff(@RequestBody CompOffHistoryVO compOffHistoryVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("CompOffHistoryController: applyCompOff() Started");

	    return compOffHistoryService.applyCompOff(compOffHistoryVO, empCode)
	            .map(response -> {
	                LOGGER.info("CompOffHistoryController: applyCompOff() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "CompOff added successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add CompOff"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CompOffHistoryController: applyCompOff() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}


}
