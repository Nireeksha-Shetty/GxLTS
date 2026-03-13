package com.galaxe.lts.LeaveService.controller;

import java.util.List;

import com.galaxe.lts.LeaveService.domain.DatesRangeVO;
import com.galaxe.lts.LeaveService.domain.LeaveApprovalsVO;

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
		            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add leave"))
		            .onErrorResume(exception -> {
		                LOGGER.error("LeaveHistoryController: addNegetiveLeave() Error", exception);
		                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
		            });
	}
	
	@PostMapping("/cancel-leave/{empCode}")
	public Mono<APIResponse> cancelLeave(@RequestBody List<LeaveHistoryVO> leaveHistoryVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: cancelLeave() Started");

	    return leaveHistoryService.cancelLeave(leaveHistoryVO, empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: cancelLeave() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave(s) canceled successfully");
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to cancel leave"))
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
	
	@GetMapping("/get-all-leave-of-user-with-approver-details/{empCode}")
	public Mono<APIResponse> getAllLeaveOfUser1(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: getAllLeaveOfUser1() Started");

	    return leaveHistoryService.getAllLeaveOfUserWithApproverDetails(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: getAllLeaveOfUser1() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: getAllLeaveOfUser1() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-leave-status-by-leave-id/{id}")
	public Mono<APIResponse> getAllLeaveOfUser1(@PathVariable("id") Integer id) {
	    LOGGER.info("LeaveHistoryController: getAllLeaveOfUser1() Started");

	    return leaveHistoryService.getAllLeaveStatusBasedOnLeaveId(id).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: getAllLeaveStatusBasedOnLeaveId() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: getAllLeaveStatusBasedOnLeaveId() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/get-filtered-leave-of-user/{empCode}")
	public Mono<APIResponse> filterLeaveOfUser (@RequestBody LeaveHistoryVO leaveHistoryVO, @PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: filterLeaveOfUser() Started");
	    System.out.println("started");
	    return leaveHistoryService.filterLeaveOfUser(leaveHistoryVO, empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: filterLeaveOfUser() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: filterLeaveOfUser() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-leave-of-user-for-cancellation/{empCode}")
	public Mono<APIResponse> getAllLeaveOfUserForCancellation(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: getAllLeaveOfUserForCancellation() Started");

	    return leaveHistoryService.getAllLeaveOfUserForCancellation(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: getAllLeaveOfUserForCancellation() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: getAllLeaveOfUserForCancellation() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-leave-of-approver/{empCode}")
	public Mono<APIResponse> getAllLeaveForApprover(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: getAllLeaveForApprover() Started");

	    return leaveHistoryService.getAllLeaveForApprover(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: getAllLeaveForApprover() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: getAllLeaveForApprover() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@GetMapping("/get-all-cancel-leave-of-approver/{empCode}")
	public Mono<APIResponse> getAllCancelLeaveForApprover(@PathVariable("empCode") String empCode) {
	    LOGGER.info("LeaveHistoryController: getAllCancelLeaveForApprover() Started");

	    return leaveHistoryService.getAllCancelLeaveForApprover(empCode).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: getAllCancelLeaveForApprover() Completed");
	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave retrieved successfully", response);
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: getAllCancelLeaveForApprover() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	
	@PostMapping("/approve-leave/{empCode}/{roleName}")
	public Mono<APIResponse> approveLeave(@RequestBody List<LeaveApprovalsVO> leaveHistoryVOs, @PathVariable("empCode") String empCode, @PathVariable("roleName") String roleName) {
	    LOGGER.info("LeaveHistoryController: approveLeave() Started");

	    return leaveHistoryService.approveLeave(leaveHistoryVOs, empCode, roleName).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: approveLeave() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave approved successfully");
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to approve leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: approveLeave() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/approve-cancel-leave/{empCode}")
	public Mono<APIResponse> approveCancelLeave(@RequestBody List<LeaveApprovalsVO> leaveHistoryVOs, @PathVariable("empCode") String empCode) {
		   LOGGER.info("LeaveHistoryController: approveCancelLeave() Started");

		    return leaveHistoryService.approveCancelLeave(leaveHistoryVOs, empCode).collectList()
		            .map(response -> {
		                LOGGER.info("LeaveHistoryController: approveCancelLeave() Completed");
		                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave cancellation approved successfully");
		            })
		            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to approve leave"))
		            .onErrorResume(exception -> {
		                LOGGER.error("LeaveHistoryController: approveCancelLeave() Error", exception);
		                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
		            });
	}
	
	@PostMapping("/reject-leave/{empCode}/{roleName}")
	public Mono<APIResponse> rejectLeave(@RequestBody List<LeaveApprovalsVO> leaveHistoryVOs, @PathVariable("empCode") String empCode, @PathVariable("roleName") String roleName) {
	    LOGGER.info("LeaveHistoryController: rejectLeave() Started");

	    return leaveHistoryService.rejectLeave(leaveHistoryVOs, empCode, roleName).collectList()
	            .map(response -> {
	                LOGGER.info("LeaveHistoryController: rejectLeave() Completed");
	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave rejected successfully");
	            })
	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to reject leave"))
	            .onErrorResume(exception -> {
	                LOGGER.error("LeaveHistoryController: rejectLeave() Error", exception);
	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
	            });
	}
	
	@PostMapping("/reject-cancel-leave/{empCode}")
	public Mono<APIResponse> rejectCancelLeave(@RequestBody List<LeaveApprovalsVO> leaveHistoryVOs, @PathVariable("empCode") String empCode) {
		   LOGGER.info("LeaveHistoryController: rejectCancelLeave() Started");

		    return leaveHistoryService.rejectCancelLeave(leaveHistoryVOs, empCode).collectList()
		            .map(response -> {
		                LOGGER.info("LeaveHistoryController: rejectCancelLeave() Completed");
		                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave cancellation rejected successfully");
		            })
		            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to reject leave"))
		            .onErrorResume(exception -> {
		                LOGGER.error("LeaveHistoryController: rejectCancelLeave() Error", exception);
		                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
		            });
	}
	

	@PostMapping("/get-all-leaves-and-wfh-of-user/{empCode}")
	public Mono<APIResponse> getAllLeavesAndWFHofUser(@RequestBody DatesRangeVO datesRangeVO, @PathVariable("empCode") String empCode) {
		LOGGER.info("LeaveHistoryController: getAllLeavesAndWFHofUser() Started");

		return leaveHistoryService.getAllLeavesAndWfhOfUser( empCode,datesRangeVO)
				.map(response -> {
					LOGGER.info("LeaveHistoryController: getAllLeavesAndWFHofUser() Completed");
					return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Data retrieved successfully", response);
				})
				.defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve data"))
				.onErrorResume(exception -> {
					LOGGER.error("LeaveHistoryController: getAllLeavesAndWFHofUser() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping("/get-all-leaves-and-wfh-for-manager/{empCode}")
	public Mono<APIResponse> getAllLeavesAndWfhForManager(@RequestBody DatesRangeVO datesRangeVO,
														  @PathVariable("empCode") String empCode) {
		LOGGER.info("LeaveHistoryController: getAllLeavesAndWfhForManager() Started");

		return leaveHistoryService.getAllLeavesAndWfhForManager(empCode, datesRangeVO)
				.collectList()
				.map(response -> {
					LOGGER.info("LeaveHistoryController: getAllLeavesAndWfhForManager() Completed");
					return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Data retrieved successfully", response);
				})
				.defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve data"))
				.onErrorResume(exception -> {
					LOGGER.error("LeaveHistoryController: getAllLeavesAndWfhForManager() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-color-codes")
	public Mono<APIResponse> getAllColorCodesForStatus() {
		LOGGER.info("LeaveHistoryController: getAllColorCodesForStatus() Started");

		return leaveHistoryService.getAllColorCodesOfStatus().collectList()
				.map(response -> {
					LOGGER.info("LeaveHistoryController: getAllColorCodesForStatus() Completed");
					return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "data retrieved successfully", response);
				})
				.defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve data"))
				.onErrorResume(exception -> {
					LOGGER.error("LeaveHistoryController: getAllColorCodesForStatus() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getMessage()));
				});
	}

	}
