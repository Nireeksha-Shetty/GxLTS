package com.lts.userservice.controller;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.LoggerFactory;
import com.lts.userservice.modal.MenuConfigurationVO;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.Response;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.service.MenuAccessService;

import java.nio.file.FileAlreadyExistsException;
import java.util.Collections;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@RestController
@RequestMapping("/menu")
//@CrossOrigin("*")
public class MenuAccessController {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(MenuAccessController.class);
	@Autowired
	MenuAccessService menuService;

	@PostMapping("/addMenu/{userName}")
	public Mono<ResponseEntity<Response>> createMenu(@RequestBody Mono<MenuVO> menuVOMono,
			@PathVariable("userName") String userName) {
		LOGGER.info("MenuAccessController : createMenu Start");

		return menuVOMono.flatMap(menuVO -> menuService.createMenu(menuVO, userName))
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "createMenu sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send createMenu")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send createMenu");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@PostMapping("/addMenuRoleConfiguration")
	public Mono<ResponseEntity<Response>> addMenuRoleConfiguration(@RequestBody Mono<MenuConfigurationVO> menuVOMono) {
		LOGGER.debug("MenuAccessController : addMenuRoleConfiguration Start");

		return
				menuVOMono.flatMap(menuVO -> menuService.addRoleForMenu(menuVO))
				.map(menuConfiguration -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "Menu Configuration Added successfully", menuConfiguration)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to Add Menu Configuration")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getMenuConfigurationByMenuName/{menuName}")
	public Mono<ResponseEntity<Response>> getMenuConfigurationByMenuName(@PathVariable("menuName") String menuName) {
		LOGGER.debug("MenuAccessController : getMenuConfigurationByMenuName Start");

		return menuService.getMenuConfigurationByName(menuName)
				.map(menuConfiguration -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getAllMenuDetails sent successfully", menuConfiguration)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getAllMenuDetails")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getAllMenuDetails")
	public Mono<ResponseEntity<Response>> getAllMenuDetails() {
		LOGGER.info("MenuAccessController : getAllMenuDetails Start");

		return menuService.getAllMenuDetails().collectList()
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getAllMenuDetails sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getAllMenuDetails")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getAllMenuDetails");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getAllMenuConfigDetails")
	public Mono<ResponseEntity<Response>> getAllMenuConfigDetails() {
		LOGGER.info("MenuAccessController : getAllMenuDetails Start");

		return menuService.getAllMenuConfigDetails().collectList()
				.map(userVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getAllMenuDetails sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getAllMenuDetails")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getAllMenuDetails");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getAllSubMenuDetails")
	public Mono<ResponseEntity<Response>> getAllSubMenuDetails() {
		LOGGER.info("MenuAccessController : getAllSubMenuDetails Start");

		return menuService.getAllSubMenuDetails().collectList()
				.map(userVOList -> ResponseEntity.ok(
						Response.success(HttpStatus.OK.value(), "getAllSubMenuDetails sent successfully", userVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getAllSubMenuDetails")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getAllSubMenuDetails");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@GetMapping("/getAllMenuDetailsByRole/{userRole}")
	public Mono<ResponseEntity<Response>> getAllMenuDetailsByRole(@PathVariable("userRole") String userRole) {
		LOGGER.info("MenuAccessController : getAllMenuDetailsByRole Start");

		return menuService.getAllMenuByUserRole(userRole).collectList()
				.map(menuVOList -> ResponseEntity.ok(Response.success(HttpStatus.OK.value(),
						"getAllMenuDetailsByRole sent successfully", menuVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getAllMenuDetailsByRole")))
				.onErrorResume(exception -> {
					LOGGER.info("Failed to send getAllMenuDetailsByRole");
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}

	@ExceptionHandler(FileAlreadyExistsException.class)
	public ResponseEntity<Response> handleAlreadyExistsException(FileAlreadyExistsException ex) {
		Response response = new Response(HttpStatus.CONFLICT.value(), ex.getMessage(), null);
		LOGGER.info("MenuAccessController : handleAlreadyExistsException");
		return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
	}
}
