package com.lts.userservice.controller;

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
@CrossOrigin("*")
public class MenuAccessController {

	static final Logger log = LogManager.getLogger(MenuAccessController.class);

	@Autowired
	MenuAccessService menuService;

	@PostMapping("/addMenu/{userName}")
	public Mono<ResponseEntity<MenuVO>> createMenu(@RequestBody Mono<MenuVO> menuVOMono,
			@PathVariable("userName") String userName) {
		log.debug("MenuAccessController : createMenu Start");
		System.out.println("hi" + menuVOMono);
		return menuVOMono
				.flatMap(menuVO -> menuService.createMenu(menuVO, userName).map(menu -> ResponseEntity.ok(menu))
						.defaultIfEmpty(ResponseEntity.notFound().build()))
				.doFinally(signal -> log.debug("MenuAccessController : createMenu End"));
	}

	@GetMapping("/getAllMenuDetails")
	public Mono<ResponseEntity<List<MenuVO>>> getAllMenuDetails() {
		log.debug("MenuAccessController : getAllMenuDetails Start");

		return menuService.getAllMenuDetails().collectList()
				.map(menuList -> new ResponseEntity<>(menuList, HttpStatus.OK))
				.onErrorResume(
						e -> Mono.just(new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR)))
				.doFinally(signal -> log.debug("MenuAccessController : getAllMenuDetails End"));
	}

	@GetMapping("/getAllSubMenuDetails")
	public Mono<ResponseEntity<List<SubMenuVO>>> getAllSubMenuDetails() {
		log.debug("MenuAccessController : getAllSubMenuDetails Start");

		return menuService.getAllSubMenuDetails().collectList()
				.map(subMenuList -> new ResponseEntity<>(subMenuList, HttpStatus.OK)).onErrorResume(e -> {
					List<SubMenuVO> emptyList = Collections.emptyList();
					return Mono.just(new ResponseEntity<>(emptyList, HttpStatus.INTERNAL_SERVER_ERROR));
				}).doFinally(signal -> log.debug("MenuAccessController : getAllSubMenuDetails End"));
	}
	
	@GetMapping("/getAllMenuDetailsByRole/{userRole}")
	public Mono<ResponseEntity<Response>> getAllMenuDetailsByRole(@PathVariable("userRole") String userRole) {
		log.debug("MenuAccessController : getAllMenuDetailsByRole Start");

		return menuService.getAllMenuByUserRole(userRole).collectList()
				.map(menuVOList -> ResponseEntity
						.ok(Response.success(HttpStatus.OK.value(), "getAllMenuDetailsByRole sent successfully", menuVOList)))
				.defaultIfEmpty(ResponseEntity.status(HttpStatus.BAD_REQUEST)
						.body(Response.error(HttpStatus.BAD_REQUEST.value(), "Failed to send getAllMenuDetailsByRole")))
				.onErrorResume(exception -> {
					return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Response
							.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), exception.getClass().getSimpleName())));
				});
	}
	
//	@GetMapping("/getAllMenuDetailsByRole/{userRole}")
//	public Mono<ResponseEntity<List<MenuVO>>> getAllMenuDetailsByRole(@PathVariable("userRole") String userRole) {
//		log.debug("MenuAccessController : getAllMenuDetailsByRole Start");
//
//		return menuService.getAllMenuByUserRole(userRole).collectList()
//				.map(menuVOList -> new ResponseEntity<>(menuVOList, HttpStatus.OK)).onErrorResume(e -> {
//					log.error("An error occurred while fetching menu details: {}", e.getMessage());
//					return Mono.just(new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR));
//				}).doFinally(signal -> log.debug("MenuAccessController : getAllMenuDetailsByRole End"));
//	}

	
	@ExceptionHandler(FileAlreadyExistsException.class)
	public ResponseEntity<Response> handleAlreadyExistsException(FileAlreadyExistsException ex) {
		Response response = new Response(HttpStatus.CONFLICT.value(), ex.getMessage(), null);
		return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
	}
}
