package com.galaxe.lts.controller;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.galaxe.lts.service.UserRoleService;

@RestController
@RequestMapping("/user")
@CrossOrigin("*")
public class UserRoleController {
	
	static final Logger log = LogManager.getLogger(UserRoleController.class);
	
	@Autowired
	UserRoleService userRoleService;
	
	@GetMapping("/getAllRoles")
	public ResponseEntity<Object> getAllRoles() {
		log.debug("UserRoleController : getAllRoles start");
		
		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(userRoleService.getRole(), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("UserRoleController : getAllRoles End");
		return responseEntity;
	}
}
