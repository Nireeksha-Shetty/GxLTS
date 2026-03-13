package com.lts.userservice.controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.service.MenuAccessService;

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
	public ResponseEntity<Object> createMenu(@RequestBody MenuVO menuVO, @PathVariable("userName") String userName) {
		log.debug("MenuAccessController : createMenu Start");
		
		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(menuService.createMenu(menuVO, userName), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("MenuAccessController : createMenu End");
		return responseEntity;
	}


	@PostMapping("/addSubMenu/{userName}")
	public ResponseEntity<Object> createSubMenu(@RequestBody SubMenuVO subMenuVO, @PathVariable("userName") String userName) {
		log.debug("MenuAccessController : createSubMenu Start");
		
		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(menuService.createSubMenu(subMenuVO, userName), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("MenuAccessController : createSubMenu End");
		return responseEntity;
	}

	
	@GetMapping("/getAllMenuDetails")
	public ResponseEntity<Object> getAllMenuDetails() {
		log.debug("MenuAccessController : getAllMenuDetails Start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(menuService.getAllMenuDetails(), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("MenuAccessController : getAllMenuDetails End");
		return responseEntity;
	}
	
	
	@GetMapping("/getAllSubMenuDetails")
	public ResponseEntity<Object> getAllSubMenuDetails() {
		log.debug("MenuAccessController : getAllSubMenuDetails Start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(menuService.getAllSubMenuDetails(), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("MenuAccessController : getAllSubMenuDetails End");
		return responseEntity;
	}

	
	@GetMapping("/getAllMenuDetailsByRole/{userRole}")
	public ResponseEntity<Object> getAllMenuDetailsByRole(@PathVariable("userRole") String userRole) {
		log.debug("MenuAccessController : getAllMenuDetailsByRole Start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(menuService.getAllMenuByUserRole(userRole), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("MenuAccessController : getAllMenuDetailsByRole End");
		return responseEntity;
	}
	
	@PostMapping("/addSubMenuList/{userName}")
	public ResponseEntity<Object> createSubMenuList(
	    @RequestBody List<SubMenuVO> subMenuVOList,
	    @PathVariable("userName") String userName) {
	    log.debug("MenuAccessController : createSubMenuList Start");

	    ResponseEntity<Object> responseEntity = null;
	    try {
	        List<SubMenuVO> result = menuService.createSubMenuList(subMenuVOList, userName);
	        responseEntity = new ResponseEntity<>(result, HttpStatus.OK);
	    } catch (Exception e) {
	        responseEntity = new ResponseEntity<>(e, HttpStatus.INTERNAL_SERVER_ERROR);
	    }

	    log.debug("MenuAccessController : createSubMenuList End");
	    return responseEntity;
	}



}

