package com.lts.userservice.controller;

import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lts.userservice.domain.Response;
import com.lts.userservice.service.MenuAccessService;
import com.lts.userservice.service.RoleService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/role")
// @CrossOrigin("*")
public class RoleController {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(RoleController.class);
	
	@Autowired
	RoleService roleService;
	
	@GetMapping("/get-all-roles")
	public Mono<ResponseEntity<Response>> getAllRoles() {
		LOGGER.info("RoleController : getAllRoles Start");
			return roleService.getAllRoles().collectList()
					.map(roleList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
							"role sent successfully", roleList)))
					.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
							Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send role")))
					.onErrorResume(exception -> {
						return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
								.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
					});
		}
	
	@GetMapping("/getRoleById/{id}")
	public Mono<ResponseEntity<Response>> getRoleById(@PathVariable("id") Integer id) {
		System.out.println("enetred");
		LOGGER.info("UserProfileController : getRoleById Start");

		return roleService.getRoleById(id)
				.map(role -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getRoleById sent successfully", role)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getRoleById")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
	@GetMapping("/getRoleByName/{roleName}")
	public Mono<ResponseEntity<Response>> getRoleByName(@PathVariable("roleName") String roleName) {
		LOGGER.info("UserProfileController : getRoleByName Start");
		System.out.println("enetred");

		return roleService.getRoleByName(roleName)
				.map(role -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getRoleByName sent successfully", role)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getRoleByName")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

}
