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
import com.galaxe.lts.LeaveService.domain.CompOffApprovalsVO;
import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveApprovalsVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.domain.UserCompOffVO;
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

		    return  compOffHistoryService.applyCompOff(compOffHistoryVO, empCode)
		            .map(response -> {
		                LOGGER.info("CompOffHistoryController: applyCompOff() Completed");
		                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
		            })
		            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add leave"))
		            .onErrorResume(exception -> {
		                LOGGER.error("CompOffHistoryController: applyCompOff() Error", exception);
		                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
		            });
	}
	
	@GetMapping("/get-all-comp-off-of-user/{empCode}")
	public Mono<APIResponse> getAllCompOffOfUser(@PathVariable("empCode") String empCode) {
	    LOGGER.info("CompOffHistoryController: getAllCompOffOfUser() Started");

	    return compOffHistoryService.getAllCompOffOfUser(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("CompOffHistoryController: getAllCompOffOfUser() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Comp-Off retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Comp-Off"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CompOffHistoryController: getAllCompOffOfUser() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-approver-status-by-id/{compOffId}")
	public Mono<APIResponse> getAllCompOffStatusBasedOnCompOffId(@PathVariable("compOffId") Integer compOffId) {
	    LOGGER.info("CompOffHistoryController: getAllCompOffStatusBasedOnCompOffId() Started");

	    return compOffHistoryService.getAllCompOffStatusBasedOnCompOffId(compOffId).collectList()
	            .map(response -> {
	                LOGGER.info("CompOffHistoryController: getAllCompOffStatusBasedOnCompOffId() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Comp-Off retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Comp-Off"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CompOffHistoryController: getAllCompOffStatusBasedOnCompOffId() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-comp-off-of-approver/{empCode}")
	public Mono<APIResponse> getAllCompOffForApprover(@PathVariable("empCode") String empCode) {
	    LOGGER.info("CompOffHistoryController: getAllCompOffForApprover() Started");

	    return compOffHistoryService.getAllCompOffForApprover(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("CompOffHistoryController: getAllCompOffForApprover() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Comp-Off retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Comp-Off"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CompOffHistoryController: getAllCompOffForApprover() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/approve-comp-off/{empCode}/{roleName}")
	public Mono<APIResponse> approveCompOff(@RequestBody List<CompOffApprovalsVO> compOffApprovalsVO, @PathVariable("empCode") String empCode, @PathVariable("roleName") String roleName) {
	    LOGGER.info("CompOffHistoryController: approveCompOff() Started");

	    return compOffHistoryService.approveCompOff(compOffApprovalsVO, empCode, roleName).collectList()
	            .map(response -> {
	                LOGGER.info("CompOffHistoryController: approveCompOff() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Comp Off approved successfully");
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to approve Comp Off"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CompOffHistoryController: approveCompOff() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/reject-comp-off/{empCode}/{roleName}")
	public Mono<APIResponse> rejectCompOff(@RequestBody List<CompOffApprovalsVO> compOffApprovalsVO, @PathVariable("empCode") String empCode, @PathVariable("roleName") String roleName) {
	    LOGGER.info("CompOffHistoryController: rejectCompOff() Started");

	    return compOffHistoryService.rejectCompOff(compOffApprovalsVO, empCode, roleName).collectList()
	            .map(response -> {
	                LOGGER.info("CompOffHistoryController: rejectCompOff() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Comp Off rejected successfully");
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to reject Comp Off"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CompOffHistoryController: rejectCompOff() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/get-filtered-comp-off/{empCode}")
	public Mono<APIResponse> filterCompOffOfUser(@RequestBody UserCompOffVO userCompOffVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("CompOffHistoryController: filterCompOffOfUser() Started");

	    return compOffHistoryService.filterCompOffOfUser(userCompOffVO, empCode).collectList()
	            .map(response -> {
	                LOGGER.info("CompOffHistoryController: filterCompOffOfUser() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Comp-Off retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Comp-Off"))
	            .onErrorResume(exception -> {
	                LOGGER.error("CompOffHistoryController: filterCompOffOfUser() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}


}
