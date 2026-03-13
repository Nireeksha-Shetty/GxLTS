package com.galaxe.lts.controller;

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

import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import com.galaxe.lts.domain.ApprovalAuthority;
import com.galaxe.lts.domain.User;
import com.galaxe.lts.modal.UserVO;
import com.galaxe.lts.repository.UserRepository;
import com.galaxe.lts.service.UserService;

@RestController
@RequestMapping("/user")
@CrossOrigin("*")
public class UserController {

	static final Logger log = LogManager.getLogger(UserController.class);
	
	@Autowired
	UserService userService;
	
	@Autowired
	UserRepository userRepository;

	/**
	 * 
	 * @param userProfileVO
	 * @return
	 */
	@PostMapping(path = "/addUser")
	public ResponseEntity<Object> addUser(@RequestBody UserVO userVO) {
		log.debug("UserController : addUser start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(userService.addUserProfile(userVO), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("UserController : addUser end");
		return responseEntity;
	}
	
	/**
	 * 
	 * @param userProfileVO
	 * @return
	 */
	@PostMapping(path = "/addApprovalAuthority")
	public ResponseEntity<Object> addApprovalAuthority(@RequestBody ApprovalAuthority approvalAuthority) {
		log.debug("UserController : addApprovalAuthority start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(userService.addApprovalAuthority(approvalAuthority), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("UserController : addApprovalAuthority end");
		return responseEntity;
	}
	
	 @GetMapping("/getApprovingAuthorityByEmployee/{email}")
		public ResponseEntity<Object> getApprovingAuthorityByEmployee(@PathVariable("email") String email) {
	        List<User> employee = userRepository.findByEmail(email);
	        log.debug("UserController : getApprovingAuthorityByEmployee Start");

			ResponseEntity<Object> responseEntity = null;
			try {
				responseEntity = new ResponseEntity<>(userService.getApprovalAuthorityByEmployee(employee.get(0)), HttpStatus.OK);
			} catch (Exception e) {
				responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
			}
			
			log.debug("UserController : getApprovingAuthorityByEmployee End");
			return responseEntity;
	    }
	
}