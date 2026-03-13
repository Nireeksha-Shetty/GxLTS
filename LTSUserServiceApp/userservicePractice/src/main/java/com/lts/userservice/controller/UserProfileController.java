//package com.lts.userservice.controller;
//
//import java.util.List;
//
//import org.apache.logging.log4j.LogManager;
//import org.apache.logging.log4j.Logger;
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
//import com.lts.userservice.domain.UserProfile;
//import com.lts.userservice.modal.UserVO;
//import com.lts.userservice.repository.UserProfileRepository;
//import com.lts.userservice.service.UserProfileService;
//
//@RestController
//@RequestMapping("/user")
//@CrossOrigin("*")
//public class UserProfileController {
//
//	static final Logger log = LogManager.getLogger(UserProfileController.class);
//	
//	@Autowired
//	UserProfileService userProfileService;
//	
//	@Autowired
//	UserProfileRepository userRepository;
//
//	/**
//	 * 
//	 * @param userProfileVO
//	 * @return
//	 */
//	@PostMapping(path = "/addUser")
//	public ResponseEntity<Object> addUser(@RequestBody UserVO userVO) {
//		log.debug("UserController : addUser start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(userProfileService.addUserProfile(userVO), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("UserController : addUser end");
//		return responseEntity;
//	}
//	@GetMapping("/getUserByName/{userName}")
//	public ResponseEntity<Object> getUserByName(@PathVariable("userName") String userName) {
//		log.debug("UserController : getUserByName Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(userProfileService.getUserProfileByUserName(userName), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//
//		log.debug("UserController : getUserByName End");
//
//		return responseEntity;
//	}
//	
//	/**
//	 * 
//	 * @param userProfileVO
//	 * @return
//	 */
////	@PostMapping(path = "/addApprovalAuthority")
////	public ResponseEntity<Object> addApprovalAuthority(@RequestBody ApprovalAuthority approvalAuthority) {
////		log.debug("UserController : addApprovalAuthority start");
////
////		ResponseEntity<Object> responseEntity = null;
////		try {
////			responseEntity = new ResponseEntity<>(userService.addApprovalAuthority(approvalAuthority), HttpStatus.OK);
////		} catch (Exception e) {
////			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
////		}
////		
////		log.debug("UserController : addApprovalAuthority end");
////		return responseEntity;
////	}
//	
////	 @GetMapping("/getApprovingAuthorityByEmployee/{email}")
////		public ResponseEntity<Object> getApprovingAuthorityByEmployee(@PathVariable("email") String email) {
////	        List<UserProfile> employee = userRepository.findByEmail(email);
////	        log.debug("UserController : getApprovingAuthorityByEmployee Start");
////
////			ResponseEntity<Object> responseEntity = null;
////			try {
////				responseEntity = new ResponseEntity<>(userService.getApprovalAuthorityByEmployee(employee.get(0)), HttpStatus.OK);
////			} catch (Exception e) {
////				responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
////			}
////			
////			log.debug("UserController : getApprovingAuthorityByEmployee End");
////			return responseEntity;
////	    }
//	
//}
