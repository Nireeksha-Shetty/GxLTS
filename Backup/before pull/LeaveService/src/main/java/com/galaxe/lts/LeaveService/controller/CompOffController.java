package com.galaxe.lts.LeaveService.controller;
//package com.lts.LeaveService.controller;
//
//import com.lts.LeaveService.LeaveServiceApplication;
//import org.apache.logging.log4j.LogManager;
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.CrossOrigin;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//import com.lts.LeaveService.modal.APIResponse;
//import com.lts.LeaveService.modal.CompOffVO;
//import com.lts.LeaveService.modal.LeaveVO;
//import com.lts.LeaveService.service.CompOffService;
//import com.lts.LeaveService.service.LeaveService;
//
//import reactor.core.publisher.Mono;
//
//@RestController
//@RequestMapping("/comp-off")
////@CrossOrigin("*")
//public class CompOffController {
//
//	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);
//
//	@Autowired
//	CompOffService compOffService;
//
//	@PostMapping("/add-comp-off")
//	public Mono<ResponseEntity<APIResponse>> addCompOff(@RequestBody CompOffVO compOffVO) {
//		LOGGER.info("CompOffController: addCompOff Started");
//		System.out.println("hi");
//		System.out.println("ll"+compOffVO);
//		return compOffService.addCompOffRequestByEmployee(compOffVO)
//				.map(response -> ResponseEntity.ok(APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Comp-Off added successfully", response)))
//				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(APIResponse.error(
//						HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add Comp-Off")))
//				.onErrorResume(exception -> {
//					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//							.body(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
//									HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName())));
//				});
//	}
//
//	@GetMapping("/get-comp-off-request/{username}")
//	public Mono<APIResponse> getCompOffRequest(@PathVariable("username") String username) {
//		LOGGER.info("CompOffController : getCompOffRequest Started");
//
//		return compOffService.getAllCompOffRequestOfEmployee(username).collectList()
//				.map(response -> APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
//						"Comp-Off requset found", response))
//				.defaultIfEmpty(APIResponse.error(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(),
//						"Comp-Off request not found"));
//	}
//
//}
