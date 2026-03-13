package com.lts.LeaveService.controller;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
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
import com.lts.LeaveService.modal.LeaveTypeVO;
import com.lts.LeaveService.modal.LeaveVO;
import com.lts.LeaveService.service.LeaveService;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
@CrossOrigin("*")
public class LeaveController {

	static final Logger log = LogManager.getLogger(LeaveController.class);

	@Autowired
	LeaveService leaveService;

	@GetMapping("/getAllLeaveCategory")
	public Mono<APIResponse> getAllLeaveCategory() {
		log.debug("LeaveController : getAllLeaveCategory Start");

		return leaveService.getAllLeaveCategory().collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Leave category found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No leave category found"));
	}
	
	@GetMapping("/getLeaveTypeById/{id}")
	public Mono<APIResponse> getLeaveTypeById(@PathVariable("id") Integer id) {
		log.debug("LeaveController : getLeaveTypeById Start");

		return leaveService.getAllLeaveTypeById(id)
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Leave category found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No leave category found"));
	}

	@GetMapping("/getAllLeaveType")
	public Mono<APIResponse> getAllLeaveType() {
		log.debug("LeaveController : getAllLeaveType Start");

		return leaveService.getAllLeaveType().collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Leave type found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No leave type found"));
	}

	@GetMapping("/getAllLeaveTypeByCategory/{categoryId}")
	public Mono<APIResponse> getAllLeaveTypeByCategory(@PathVariable("categoryId") Integer categoryId) {
		log.debug("LeaveController : getAllLeaveTypeByCategory Start");

		return leaveService.getAllLeaveTypeByCategory(categoryId).collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Leave type by category sent successfully", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"Leave type by category not sent"));
	}

	@GetMapping("/getAllLeaveOfUser/{username}")
	public Mono<APIResponse> getAllLeaveOfUser(@PathVariable("username") String username) {
		log.debug("LeaveController : getAllLeaveOfUser Start");

		return leaveService.getAllLeaveOfUser(username).collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Leave request found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No leave request found"));
	}
	
	@GetMapping("/getAllLeaveForApproval/{username}")
	public Mono<APIResponse> getAllLeaveForApproval(@PathVariable("username") String username) {
		log.debug("LeaveController : getAllLeaveForApproval Start");

		return leaveService.getAllLeaveForApproval(username).collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Approval leave request found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No approval leave request found"));
	}
	
	@GetMapping("/getAllLeaveForDelegateApproval/{username}")
	public Mono<APIResponse> getAllLeaveForDelegateApproval(@PathVariable("username") String username) {
		log.debug("LeaveController : getAllLeaveForDelegateApproval Start");

		return leaveService.getAllLeaveForDelegateApproval(username).collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Approval leave request found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No approval leave request found"));
	}
	
	@GetMapping("/getAllLeaveForCancellation/{username}")
	public Mono<APIResponse> getAllLeaveForCancellation(@PathVariable("username") String username) {
		log.debug("LeaveController : getAllLeaveForCancellation Start");

		return leaveService.getAllLeaveForCancellation(username).collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Approval leave request found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No approval leave request found"));
	}
	
	@GetMapping("/getAllLeaveForDelegateCancellation/{username}")
	public Mono<APIResponse> getAllLeaveForDelegateCancellation(@PathVariable("username") String username) {
		log.debug("LeaveController : getAllLeaveForDelegateCancellation Start");

		return leaveService.getAllLeaveForDelegateCancellation(username).collectList()
				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
						"Approval leave request found", travelModes))
				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
						"No approval leave request found"));
	}

	@PutMapping("/cancelLeave")
	public Flux<APIResponse> cancelLeave(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : cancelLeave Start");
		
		return leaveService.cancelLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave cancelled successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not cancelled"));
			}
		}).flux();
	}
	
	@PutMapping("/approveLeave")
	public Flux<APIResponse> approveLeave(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : approveLeave Start");
		
		return leaveService.approveLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave Approved successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not approved"));
			}
		}).flux();
	}
	
	@PutMapping("/delegateApproveLeave")
	public Flux<APIResponse> delegateApproveLeave(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : delegateApproveLeave Start");
		
		return leaveService.delegateApproveLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave Approved successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not approved"));
			}
		}).flux();
	}
	
	@PutMapping("/rejectLeave")
	public Flux<APIResponse> rejectLeave(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : rejectLeave Start");
		
		return leaveService.rejectLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
			}
		}).flux();
	}
	
	@PutMapping("/delegateRejectLeave")
	public Flux<APIResponse> delegateRejectLeave(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : delegateRejectLeave Start");
		
		return leaveService.delegateRejectLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
			}
		}).flux();
	}

	
	@PutMapping("/approveCancel")
	public Flux<APIResponse> approveCancel(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : approveCancel Start");
		
		return leaveService.approveCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave cancelled successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not cancelled"));
			}
		}).flux();
	}
	
	@PutMapping("/delegateApproveCancel")
	public Flux<APIResponse> delegateApproveCancel(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : delegateApproveCancel Start");
		
		return leaveService.delegateApproveCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave cancelled successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not cancelled"));
			}
		}).flux();
	}
	
	@PutMapping("/rejectCancel")
	public Flux<APIResponse> rejectCancel(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : rejectCancel Start");
		
		return leaveService.rejectCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
			}
		}).flux();
	}
	
	@PutMapping("/delegateRejectCancel")
	public Flux<APIResponse> delegateRejectCancel(@RequestBody List<LeaveVO> leaveVO) {
		log.debug("LeaveController : delegateRejectCancel Start");
		
		return leaveService.delegateRejectCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
			if (!travelRequestVOs.isEmpty()) {
				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
						travelRequestVOs));
			} else {
				return Mono.just(
						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
			}
		}).flux();
	}
	
	@PostMapping("/addLeave")
	public Mono<ResponseEntity<APIResponse>> addLeave(@RequestBody LeaveVO leaveVO) {
		log.debug("LeaveController: addLeave Start");
		
		return leaveService.addLeave(leaveVO)
				.map(response -> ResponseEntity
						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave added successfully", response)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to add leave")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
				});
	}
	
	@PostMapping("/updateApproverStatus/{fromDate}/{toDate}/{approverId}/{delegateId}")
	public Mono<ResponseEntity<APIResponse>> updateApproverStatus(
	    @PathVariable("fromDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
	    @PathVariable("toDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
	    @PathVariable("approverId") Integer approverId,
	    @PathVariable("delegateId") Integer delegateId) {
	    
	    return leaveService.updateApproverStatus(fromDate, toDate, approverId, delegateId)
	        .map(response -> ResponseEntity
	            .ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Approver status updated successfully", response)))
	        .onErrorResume(exception -> {
	            return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
	                .error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
	        });
	}


}
