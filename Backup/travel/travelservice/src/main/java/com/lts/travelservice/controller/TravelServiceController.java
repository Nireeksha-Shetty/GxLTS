//package com.lts.travelservice.controller;
//
//import java.util.List;
//
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.CrossOrigin;
//import org.springframework.web.bind.annotation.ExceptionHandler;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.PutMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//import com.lts.travelservice.TravelserviceApplication;
//import com.lts.travelservice.domain.APIResponse;
//import com.lts.travelservice.domain.TravelModeVO;
//import com.lts.travelservice.domain.TravelReasonVO;
//import com.lts.travelservice.domain.TravelHistoryVO;
//import com.lts.travelservice.exception.AlreadyExistsException;
//import com.lts.travelservice.service.TravelService;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//@RestController
//@RequestMapping("/travel")
////@CrossOrigin("*")
//public class TravelServiceController {
//	
//	private final static Logger LOGGER = LoggerFactory.getLogger(TravelserviceApplication.class);
//
//	@Autowired
//	TravelService travelService;
//
//	@PostMapping("/add-travel-mode")
//	public Mono<ResponseEntity<APIResponse>> addTravelMode(@RequestBody TravelModeVO travelModeVO) {
//		LOGGER.info("TravelServiceController : addTravelMode Started");
//		return travelService.createTravelMode(travelModeVO)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel mode created successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(APIResponse.error(
//						HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to create travel mode")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//
//	@PutMapping("/update-travel-mode")
//	public Mono<ResponseEntity<APIResponse>> updateTravelMode(@RequestBody TravelModeVO travelModeVO) {
//		LOGGER.info("TravelServiceController : updateTravelMode Started");
//		return travelService.updateTravelMode(travelModeVO)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel mode updated successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(APIResponse.error(
//						HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to update travel mode")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@PutMapping("/delete-travel-mode")
//	public Mono<ResponseEntity<APIResponse>> deleteTravelMode(@RequestBody TravelModeVO travelModeVO) {
//		LOGGER.info("TravelServiceController : deleteTravelMode Started");
//		return travelService.deleteTravelMode(travelModeVO)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel mode deleted successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(APIResponse.error(
//						HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to delete travel mode")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//
//	@PostMapping("/add-travel-reason")
//	public Mono<ResponseEntity<APIResponse>> addTravelReason(@RequestBody TravelReasonVO travelReasonVO) {
//		LOGGER.info("TravelServiceController : addTravelReason Started");
//		return travelService.createTravelReason(travelReasonVO)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel reason created successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
//								"Failed to create travel reason")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//
//	@PutMapping("/update-travel-reason")
//	public Mono<ResponseEntity<APIResponse>> updateTravelReason(@RequestBody TravelReasonVO travelReasonVO) {
//		LOGGER.info("TravelServiceController : updateTravelReason Started");
//		return travelService.updateTravelReason(travelReasonVO)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel reason updated successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
//								"Failed to update travel reason")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//
//	@PutMapping("/delete-travel-reason")
//	public Mono<ResponseEntity<APIResponse>> deleteTravelReason(@RequestBody TravelReasonVO travelReasonVO) {
//		LOGGER.info("TravelServiceController : deleteTravelReason Started");
//		return travelService.deleteTravelReason(travelReasonVO)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel reason deleted successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
//								"Failed to delete travel reason")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//	
//	@ExceptionHandler(AlreadyExistsException.class)
//	public ResponseEntity<APIResponse> handleAlreadyExistsException(AlreadyExistsException ex) {
//		APIResponse response = new APIResponse(HttpStatus.CONFLICT.value(), HttpStatus.CONFLICT.name(), ex.getMessage(),
//				null);
//		return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
//	}
//
//	@GetMapping("/get-all-travel-modes")
//	public Mono<APIResponse> getAllTravelModes() {
//		LOGGER.info("TravelServiceController : getAllTravelModes Started");
//		return travelService.getAllTravelMode().collectList()
//				.map(travelModes -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel Modes Found", travelModes))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						" No Travel Modes Found"));
//	}
//
//	@GetMapping("/get-all-travel-reasons")
//	public Mono<APIResponse> getAllTravelReasons() {
//		LOGGER.info("TravelServiceController : getAllTravelReasons Started");
//		return travelService.getAllTravelReason().collectList()
//				.map(travelReasons -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel Reasons Found", travelReasons))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No Travel Reasons Found"));
//	}
//
//	@PostMapping("/add-travel-request/{empCode}")
//	public Mono<ResponseEntity<APIResponse>> addTravelRequest(@RequestBody TravelHistoryVO travelRequestVO,
//			@PathVariable("empCode") String empCode) {
//		LOGGER.info("TravelServiceController : addTravelRequest Started");
//		return travelService.addTravelRequestByEmpId(travelRequestVO, empCode)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel request created successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
//						.body(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
//								"Failed to create travel request")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//
//	@GetMapping("/get-travel-request/{empCode}")
//	public Mono<APIResponse> getTravelRequestsByEmpCodeManager(@PathVariable String empCode) {
//		LOGGER.info("TravelServiceController : getTravelRequestsByEmpCodeManager Started");
//		// Retrieve the user by empCode
//		return travelService.getTravelRequestsByEmpCode(empCode).collectList()
//				.map(travelReasons -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel Request Found", travelReasons))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No Travel Request Found"));
//
//	}
//
//	@PostMapping("/cancel-travel-requests")
//	public Flux<APIResponse> cancelTravelRequests(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : cancelTravelRequests Started");
//		return travelService.updateTravelCancelRequests(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests updated successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	
//	@GetMapping("/get-travel-request-manager-approval/{empCode}")
//	public Mono<APIResponse> getTravelRequestsForManagerApprovals(@PathVariable String empCode) {
//		LOGGER.info("TravelServiceController : getTravelRequestsForManagerApprovals Started");
//		// Retrieve the user by empCode
//		return travelService.getTravelRequestsForManagerApprovals(empCode).collectList()
//				.map(travelReasons -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel Request Found", travelReasons))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No Travel Request Found"));
//
//	}
//	@GetMapping("/get-travel-request-account-head-approval/{empCode}")
//	public Mono<APIResponse> getTravelRequestsForAccountHeadApprovals(@PathVariable String empCode) {
//		LOGGER.info("TravelServiceController : getTravelRequestsForAccountHeadApprovals Started");
//		// Retrieve the user by empCode
//		return travelService.getTravelRequestsForAccountHeadApprovals(empCode).collectList()
//				.map(travelReasons -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel Request Found", travelReasons))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No Travel Request Found"));
//
//	}
//	@GetMapping("/get-travel-request-hr-head-approval/{empCode}")
//	public Mono<APIResponse> getTravelRequestsForHrHeadApprovals(@PathVariable String empCode) {
//		LOGGER.info("TravelServiceController : getTravelRequestsForHrHeadApprovals Started");
//		// Retrieve the user by empCode
//		return travelService.getTravelRequestsForManagerApprovals(empCode).collectList()
//				.map(travelReasons -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel Request Found", travelReasons))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No Travel Request Found"));
//
//	}
//	@GetMapping("/get-travel-request-india-head-approval/{empCode}")
//	public Mono<APIResponse> getTravelRequestsForIndiaHeadApprovals(@PathVariable String empCode) {
//		LOGGER.info("TravelServiceController : getTravelRequestsForIndiaHeadApprovals Started");
//		// Retrieve the user by empCode
//		return travelService.getTravelRequestsForManagerApprovals(empCode).collectList()
//				.map(travelReasons -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel Request Found", travelReasons))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No Travel Request Found"));
//
//	}
//	
//	@PutMapping("/approve-travel-requests-manager")
//	public Flux<APIResponse> approveTravelRequestsByManager(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : approveTravelRequestsByManager Started");
//		return travelService.approveTravelRequestsForManager(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests approved successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/approve-travel-requests-account-head")
//	public Flux<APIResponse> approveTravelRequestsByAccountHead(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : approveTravelRequestsByAccountHead Started");
//		return travelService.approveTravelRequestsForAccountHead(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests approved successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	@PutMapping("/approve-travel-requests-hr-head")
//	public Flux<APIResponse> approveTravelRequestsByHrHead(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : approveTravelRequestsByHrHead Started");
//		return travelService.approveTravelRequestsForHrHead(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests approved successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	@PutMapping("/approve-travel-requests-india-head")
//	public Flux<APIResponse> approveTravelRequestsByIndiaHead(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : approveTravelRequestsByIndiaHead Started");
//		return travelService.approveTravelRequestsForIndiaHead(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests approved successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/reject-travel-requests-manager")
//	public Flux<APIResponse> rejectTravelRequestsByManager(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : rejectTravelRequestsByManager Started");
//		return travelService.rejectTravelRequestsForManager(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests approved successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	
//	@PutMapping("/reject-travel-requests-account-head")
//	public Flux<APIResponse> rejectTravelRequestsByAccountHead(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : rejectTravelRequestsByAccountHead Started");
//		return travelService.rejectTravelRequestsForAccountHead(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests rejected successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	@PutMapping("/reject-travel-requests-hr-head")
//	public Flux<APIResponse> rejectTravelRequestsByHrHead(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : rejectTravelRequestsByHrHead Started");
//		return travelService.rejectTravelRequestsForHrHead(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests rejected successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//	@PutMapping("/reject-travel-requests-india-head")
//	public Flux<APIResponse> rejectTravelRequestsByIndiaHead(@RequestBody List<TravelHistoryVO> travelRequests) {
//		LOGGER.info("TravelServiceController : rejectTravelRequestsByIndiaHead Started");
//		return travelService.rejectTravelRequestsForIndiaHead(travelRequests).collectList().flatMap(travelRequestVOs -> {
//			if (!travelRequestVOs.isEmpty()) {
//				return Mono.just(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Travel requests rejected successfully", travelRequestVOs));
//			} else {
//				return Mono.just(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"No travel requests found for the provided IDs"));
//			}
//		}).flux();
//	}
//}
