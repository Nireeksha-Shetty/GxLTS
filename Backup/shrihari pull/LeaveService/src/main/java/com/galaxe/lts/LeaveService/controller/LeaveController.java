package com.galaxe.lts.LeaveService.controller;
//package com.lts.LeaveService.controller;
//
//import java.time.LocalDate;
//import java.util.Collections;
//import java.util.List;
//
//import org.apache.logging.log4j.LogManager;
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import com.lts.LeaveService.LeaveServiceApplication;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.format.annotation.DateTimeFormat;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.CrossOrigin;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.PutMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RequestParam;
//import org.springframework.web.bind.annotation.RestController;
//
//import com.lts.LeaveService.modal.APIResponse;
//import com.lts.LeaveService.modal.LeaveCategoryVO;
//import com.lts.LeaveService.modal.LeaveTypeLimitsVO;
//import com.lts.LeaveService.modal.LeaveTypeVO;
//import com.lts.LeaveService.modal.LeaveVO;
//import com.lts.LeaveService.service.LeaveService;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//@RestController
//@RequestMapping("/leave")
////@CrossOrigin("*")
//public class LeaveController {
//
//	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);
//
//	@Autowired
//	LeaveService leaveService;
//
//	@GetMapping("/getAllLeaveCategory")
//	public Mono<APIResponse> getAllLeaveCategory() {
//		LOGGER.info("LeaveController : getAllLeaveCategory() Started");
//
//
//		return leaveService.getAllLeaveCategory().collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Leave category found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No leave category found"));
//	}
//	
//	@GetMapping("/getLeaveTypeById/{id}")
//	public Mono<APIResponse> getLeaveTypeById(@PathVariable("id") Integer id) {
//		LOGGER.info("LeaveController : getLeaveTypeById() Started");
//
//		return leaveService.getAllLeaveTypeById(id)
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Leave category found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No leave category found"));
//	}
//
//	@GetMapping("/getAllLeaveType")
//	public Mono<APIResponse> getAllLeaveType() {
//		LOGGER.info("LeaveController : getAllLeaveType() Started");
//		
//		return leaveService.getAllLeaveType().collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Leave type found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No leave type found"));
//	}
//	
//	@GetMapping("/getSpecificLeaveType")
//	public Mono<APIResponse> getSpecificLeaveType() {
//		LOGGER.info("LeaveController : getSpecificLeaveType() Started");
//		
//		return leaveService.getSpecificLeaveType().collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Leave type found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No leave type found"));
//	}
//	
//	@GetMapping("/getAllLeaveTypeLimit")
//	public Mono<APIResponse> getAllLeaveTypeLimit() {
//		LOGGER.info("LeaveController : getAllLeaveTypeLimit() Started");
//
//	    return leaveService.getAllLeaveTypeLimit()
//	            .collectList()
//	            .map(leaveTypeLimits -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Leave type found", leaveTypeLimits))
//	            .defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "No leave type found"))
//	            .onErrorResume(exception -> {
//	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));   
//	             });
//	}
//
//	@GetMapping("/getAllLeaveTypeByCategory/{categoryId}")
//	public Mono<APIResponse> getAllLeaveTypeByCategory(@PathVariable("categoryId") Integer categoryId) {
//		LOGGER.info("LeaveController : getAllLeaveTypeByCategory() Started");
//
//		return leaveService.getAllLeaveTypeByCategory(categoryId).collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Leave type by category sent successfully", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"Leave type by category not sent"));
//	}
//
//	@GetMapping("/getAllLeaveOfUser/{username}")
//	public Mono<APIResponse> getAllLeaveOfUser(@PathVariable("username") String username) {
//		LOGGER.info("LeaveController : getAllLeaveOfUser() Started");
//
//		return leaveService.getAllLeaveOfUser(username).collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Leave request found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No leave request found"));
//	}
//	
//	@GetMapping("/getAllLeaveForApproval/{username}")
//	public Mono<APIResponse> getAllLeaveForApproval(@PathVariable("username") String username) {
//		LOGGER.info("LeaveController : getAllLeaveForApproval() Started");
//
//		return leaveService.getAllLeaveForApproval(username).collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Approval leave request found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No approval leave request found"));
//	}
//	
//	@GetMapping("/getAllLeaveForDelegateApproval/{username}")
//	public Mono<APIResponse> getAllLeaveForDelegateApproval(@PathVariable("username") String username) {
//		LOGGER.info("LeaveController : getAllLeaveForDelegateApproval() Started");
//
//		return leaveService.getAllLeaveForDelegateApproval(username).collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Approval leave request found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No approval leave request found"));
//	}
//	
//	@GetMapping("/getAllLeaveForCancellation/{username}")
//	public Mono<APIResponse> getAllLeaveForCancellation(@PathVariable("username") String username) {
//		LOGGER.info("LeaveController : getAllLeaveForCancellation() Started");
//
//		return leaveService.getAllLeaveForCancellation(username).collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Approval leave request found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No approval leave request found"));
//	}
//	
//	@GetMapping("/getAllLeaveForDelegateCancellation/{username}")
//	public Mono<APIResponse> getAllLeaveForDelegateCancellation(@PathVariable("username") String username) {
//		LOGGER.info("LeaveController : getAllLeaveForDelegateCancellation() Started");
//
//		return leaveService.getAllLeaveForDelegateCancellation(username).collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Approval leave request found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No approval leave request found"));
//	}
//
//	@PutMapping("/cancelLeave")
//	public Flux<APIResponse> cancelLeave(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : cancelLeave() Started");
//
//		return leaveService.cancelLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave cancelled successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not cancelled"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/approveLeave")
//	public Flux<APIResponse> approveLeave(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : approveLeave() Started");
//
//		return leaveService.approveLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave Approved successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not approved"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/delegateApproveLeave")
//	public Flux<APIResponse> delegateApproveLeave(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : delegateApproveLeave() Started");
//
//		return leaveService.delegateApproveLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave Approved successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not approved"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/rejectLeave")
//	public Flux<APIResponse> rejectLeave(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : rejectLeave() Started");
//
//		return leaveService.rejectLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/delegateRejectLeave")
//	public Flux<APIResponse> delegateRejectLeave(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : delegateRejectLeave() Started");
//
//		return leaveService.delegateRejectLeave(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
//			}
//		}).flux();
//	}
//
//	
//	@PutMapping("/approveCancel")
//	public Flux<APIResponse> approveCancel(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : approveCancel() Started");
//
//		return leaveService.approveCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave cancelled successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not cancelled"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/delegateApproveCancel")
//	public Flux<APIResponse> delegateApproveCancel(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : delegateApproveCancel() Started");
//
//		return leaveService.delegateApproveCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave cancelled successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not cancelled"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/rejectCancel")
//	public Flux<APIResponse> rejectCancel(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : rejectCancel() Started");
//
//		return leaveService.rejectCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/delegateRejectCancel")
//	public Flux<APIResponse> delegateRejectCancel(@RequestBody List<LeaveVO> leaveVO) {
//		LOGGER.info("LeaveController : delegateRejectCancel() Started");
//
//		return leaveService.delegateRejectCancel(leaveVO).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(),  HttpStatus.OK.name(),"Leave rejected successfully",
//						travelRequestVOs));
//			} else {
//				return Mono.just(
//						APIResponse.error(HttpStatus.NOT_FOUND.value(),HttpStatus.NOT_FOUND.name() ,"Leave not rejected"));
//			}
//		}).flux();
//	}
//	
//	@PostMapping("/addLeave")
//	public Mono<ResponseEntity<APIResponse>> addLeave(@RequestBody LeaveVO leaveVO) {
//		LOGGER.info("LeaveController : addLeave() Started");
//
//		return leaveService.addLeave(leaveVO)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave added successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to add leave")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/addNegetiveLeave/{role}")
//	public Mono<ResponseEntity<APIResponse>> addNegetiveLeave(@RequestBody LeaveVO leaveVO, @PathVariable("role") String role) {
//		LOGGER.info("LeaveController : addNegetiveLeave() Started");
//		return leaveService.addNegetiveLeave(leaveVO, role)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave added successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to add leave")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/addLeaveCategory/{username}")
//	public Mono<ResponseEntity<APIResponse>> addLeaveCategory(@RequestBody LeaveCategoryVO leaveCategoryVO, @PathVariable("username") String username) {
//		LOGGER.info("LeaveController : addLeaveCategory() Started");
//
//		return leaveService.createLeaveCategory(leaveCategoryVO, username)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave category added successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to add leave category")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/addLeaveType/{username}")
//	public Mono<ResponseEntity<APIResponse>> addLeaveType(@RequestBody LeaveTypeVO leaveTypeVO, @PathVariable("username") String username) {
//		LOGGER.info("LeaveController : addLeaveType() Started");
//
//		return leaveService.createLeaveType(leaveTypeVO, username)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave type added successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to add leave type")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/updateLeaveCategory/{username}")
//	public Mono<ResponseEntity<APIResponse>> updateLeaveCategory(@RequestBody LeaveCategoryVO leaveCategoryVO, @PathVariable("username") String username) {
//		LOGGER.info("LeaveController : updateLeaveCategory() Started");
//
//		return leaveService.editLeaveCategory(leaveCategoryVO, username)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave category updated successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to update leave category")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/updateLeaveType/{username}")
//	public Mono<ResponseEntity<APIResponse>> updateLeaveType(@RequestBody LeaveTypeVO leaveTypeVO, @PathVariable("username") String username) {
//		LOGGER.info("LeaveController : updateLeaveType() Started");
//
//		return leaveService.editLeaveType(leaveTypeVO, username)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave type updated successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to update leave type")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/updateLeaveTypeLimitBasedOnLeaveTypeId/{username}")
//	public Mono<ResponseEntity<APIResponse>> updateLeaveTypeLimitBasedOnLeaveTypeId(@RequestBody LeaveTypeLimitsVO leaveTypeLimitsVO, @PathVariable("username") String username) {
//		LOGGER.info("LeaveController : updateLeaveTypeLimitBasedOnLeaveTypeId() Started");
//
//		return leaveService.updateLeaveTypeLimitBasedOnLeaveTypeId(leaveTypeLimitsVO, username)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave type limit updated successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to update leave type limit")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/deleteLeaveCategory/{username}")
//	public Mono<ResponseEntity<APIResponse>> deleteLeaveCategory(@RequestBody LeaveCategoryVO leaveCategoryVO, @PathVariable("username") String username) {
//		LOGGER.info("LeaveController : deleteLeaveCategory() Started");
//
//		return leaveService.deleteLeaveCategory(leaveCategoryVO, username)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave category deleted successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to delete leave type")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/deleteLeaveType/{username}")
//	public Mono<ResponseEntity<APIResponse>> deleteLeaveType(@RequestBody LeaveTypeVO leaveTypeVO, @PathVariable("username") String username) {
//		LOGGER.info("LeaveController : deleteLeaveType() Started");
//
//		return leaveService.deleteLeaveType(leaveTypeVO, username)
//				.map(response -> ResponseEntity
//						.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name() ,"Leave type deleted successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(),HttpStatus.BAD_REQUEST.name() ,"Failed to delete leave type")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(),exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PostMapping("/updateApproverStatus/{fromDate}/{toDate}/{approverId}/{delegateId}")
//	public Mono<ResponseEntity<APIResponse>> updateApproverStatus(
//	    @PathVariable("fromDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
//	    @PathVariable("toDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
//	    @PathVariable("approverId") Integer approverId,
//	    @PathVariable("delegateId") Integer delegateId) {
//	    
//	    return leaveService.updateApproverStatus(fromDate, toDate, approverId, delegateId)
//	        .map(response -> ResponseEntity
//	            .ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Approver status updated successfully", response)))
//	        .onErrorResume(exception -> {
//	            return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(APIResponse
//	                .error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//	        });
//	}
//
//
//}
