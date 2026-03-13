package com.lts.userservice.controller;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lts.userservice.domain.Response;
import com.lts.userservice.repository.UserProfileRepository;
import com.lts.userservice.service.RoleService;
import com.lts.userservice.service.UserProfileService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/user")
//@CrossOrigin("*")
public class UserProfileController {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);
	@Autowired
	UserProfileService userProfileService;

	@Autowired
	UserProfileRepository userRepository;
	
	@Autowired
	RoleService roleService;

	@GetMapping("/get-all-users")
	public Mono<ResponseEntity<Response>> getAllUsers() {
		LOGGER.info("UserProfileController : getAllUsers Start");
			return userProfileService.getAllUsers().collectList()
					.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
							"User sent successfully", menuVOList)))
					.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
							Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send Users")))
					.onErrorResume(exception -> {
						return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
								.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
					});
		}
	
	
	
	@GetMapping("/get-all-managers")
	public Mono<ResponseEntity<Response>> getAllManagers() {
		LOGGER.info("UserProfileController : getAllManagers Start");
			return userProfileService.getAllManagers().collectList()
					.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
							"User sent successfully", menuVOList)))
					.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
							Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send Users")))
					.onErrorResume(exception -> {
						return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
								.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
					});
		}
	
	@GetMapping("/getUserByName/{userName}")
	public Mono<ResponseEntity<Response>> getUserByName(@PathVariable("userName") String userName) {
		LOGGER.info("UserProfileController : getUserByName Start");

		return userProfileService.getUserProfileByUserName(userName)
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserByName sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserByName")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getUserByName");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/getLeaveBalanceByUsername/{userName}")
	public Mono<ResponseEntity<Response>> getLeaveBalanceByUsername(@PathVariable("userName") String userName) {
		LOGGER.info("UserProfileController : getLeaveBalanceByUsername Start");

		return userProfileService.getLeaveBalanceByUsername(userName).collectList()
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserByName sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserByName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/getLeaveBalanceByUserIdAndLeaveTypeId/{userId}/{leaveTypeId}")
	public Mono<ResponseEntity<Response>> getLeaveBalanceByUserIdAndLeaveTypeId(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId) {
		LOGGER.info("UserProfileController : getLeaveBalanceByUserIdAndLeaveTypeId Start");

		return userProfileService.getLeaveBalanceByUserIdAndLeaveTypeId(userId, leaveTypeId)
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserByName sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserByName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getUserByEmpCode/{empCode}")
	public Mono<ResponseEntity<Response>> getUserByEmpCode(@PathVariable("empCode") String empCode) {
		LOGGER.info("UserProfileController : getUserByEmpCode Start");
		return userProfileService.getUserProfileByEmpCode(empCode)
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserByEmpCode sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserByEmpCode")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getUserByEmpCode");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getUserById/{userId}")
	public Mono<ResponseEntity<Response>> getUserById(@PathVariable("userId") Integer userId) {
		LOGGER.info("UserProfileController : getUserById Start");

		return userProfileService.getUserProfileByUserId(userId)
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getUserById sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getUserById")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getUserById");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getApprovingManagerByUserName/{username}")
	public Mono<ResponseEntity<Response>> getApprovingManagerByUserName(@PathVariable("username") String username) {
		LOGGER.info("UserProfileController : getApprovingManagerByUserName Start");

		return userProfileService.getApprovingManagerByUserName(username).collectList()
				.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
						"getApprovingManagerByUserName sent successfully", menuVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
						Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getApprovingManagerByUserName")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getApprovingManagerByUserName");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getApprovingDepartmentHeadByUserName/{username}")
	public Mono<ResponseEntity<Response>> getApprovingDepartmentHeadByUserName(
			@PathVariable("username") String username) {
		LOGGER.info("UserProfileController : getApprovingDepartmentHeadByUserName Start");

		return userProfileService.getApprovingDepartmentHeadByUserName(username).collectList()
				.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
						"getApprovingDepartmentHeadByUserName sent successfully", menuVOList)))
				.defaultIfEmpty(
						ResponseEntity.status(HttpStatus.BAD_REQUEST)
								.body(Response.error(HttpStatus.BAD_REQUEST.value(),
										"Failed to send getApprovingDepartmentHeadByUserName")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getApprovingDepartmentHeadByUserName");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/getEmployeesUnderManagerByUserName/{username}")
	public Mono<ResponseEntity<Response>> getEmployeesUnderManagerByUserName(
			@PathVariable("username") String username) {
		LOGGER.info("UserProfileController : getEmployeesUnderManagerByUserName Start");

		return userProfileService.getEmployeesUnderManagerByUserName(username).collectList()
				.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
						"getApprovingDepartmentHeadByUserName sent successfully", menuVOList)))
				.defaultIfEmpty(
						ResponseEntity.status(HttpStatus.BAD_REQUEST)
								.body(Response.error(HttpStatus.BAD_REQUEST.value(),
										"Failed to send getApprovingDepartmentHeadByUserName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/deductEmployeeLeaveBalance/{userId}/{leaveTypeId}/{noOfDays}")
	public Mono<ResponseEntity<Response>> deductEmployeeLeaveBalance(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("noOfDays") Integer noOfDays) {
	    LOGGER.info("UserProfileController : deductEmployeeLeaveBalance Start");
	    return userProfileService.DeductEmployeeLeaveBalance(userId, leaveTypeId, noOfDays)
	        .map((String message) -> ResponseEntity.ok(Response.successWithMessage(HttpStatus.OK.value(), message)))
	        .onErrorResume((Throwable exception) -> {
	            return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                    .body(Response.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
	        });
	}
	
	

	@GetMapping("/addEmployeeLeaveBalance/{userId}/{leaveTypeId}/{noOfDays}")
	public Mono<ResponseEntity<Response>> addEmployeeLeaveBalance(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("noOfDays") Integer noOfDays) {
	    LOGGER.info("UserProfileController : addEmployeeLeaveBalance Start");
	    return userProfileService.AddEmployeeLeaveBalance(userId, leaveTypeId, noOfDays)
	            .then(Mono.just(ResponseEntity.ok(Response.successWithStatusCode(HttpStatus.OK.value()))))
	            .onErrorResume(exception -> {
	                return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                        .body(Response.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
	            });
	}
	
	@GetMapping("/DeductEmployeeNegetiveLeaveBalance/{userId}/{leaveTypeId}/{roleId}/{noOfDays}")
	public Mono<ResponseEntity<Response>> deductEmployeeNegetiveLeaveAllocated(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("roleId") Integer roleId, @PathVariable("noOfDays") Integer noOfDays) {
	    LOGGER.info("UserProfileController : deductEmployeeNegetiveLeaveAllocated Start");
	    return userProfileService.DeductEmployeeNegetiveLeaveBalance(userId, leaveTypeId, roleId, noOfDays)
	        .map((String message) -> ResponseEntity.ok(Response.successWithMessage(HttpStatus.OK.value(), message)))
	        .onErrorResume((Throwable exception) -> {
	            return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                    .body(Response.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
	        });
	}
	
	@GetMapping("/deductEmployeeLeaveAllocated/{userId}/{leaveTypeId}/{noOfDays}")
	public Mono<ResponseEntity<Response>> deductEmployeeLeaveAllocated(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("noOfDays") Integer noOfDays) {
	    LOGGER.info("UserProfileController : deductEmployeeLeaveAllocated Start");
	    return userProfileService.DeductEmployeeLeaveAllocated(userId, leaveTypeId, noOfDays)
	            .then(Mono.just(ResponseEntity.ok(Response.successWithStatusCode(HttpStatus.OK.value()))))
	            .onErrorResume(exception -> {
	                return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                        .body(Response.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
	            });
	}

	@GetMapping("/addEmployeeLeaveAllocated/{userId}/{leaveTypeId}/{noOfDays}")
	public Mono<ResponseEntity<Response>> addEmployeeLeaveAllocated(@PathVariable("userId") Integer userId, @PathVariable("leaveTypeId") Integer leaveTypeId, @PathVariable("noOfDays") Integer noOfDays) {
	    LOGGER.info("UserProfileController : addEmployeeLeaveAllocated Start");
	    return userProfileService.AddEmployeeLeaveAllocated(userId, leaveTypeId, noOfDays)
	            .then(Mono.just(ResponseEntity.ok(Response.successWithStatusCode(HttpStatus.OK.value()))))
	            .onErrorResume(exception -> {
	                return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                        .body(Response.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
	            });
	}

}
