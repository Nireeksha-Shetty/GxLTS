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

import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.modal.LeaveCategoryVO;
import com.galaxe.lts.modal.LeaveTypeVO;
import com.galaxe.lts.modal.LeaveVO;
import com.galaxe.lts.modal.MenuVO;
import com.galaxe.lts.modal.SubMenuVO;
import com.galaxe.lts.service.LeaveService;
import com.galaxe.lts.service.MenuAccessService;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@RestController
@RequestMapping("/leave")
@CrossOrigin("*")
public class LeaveController {
	
	static final Logger log = LogManager.getLogger(LeaveController.class);
	
	@Autowired
	LeaveService leaveService;

	
	@PostMapping("/addLeaveCategory/{userName}")
	public ResponseEntity<Object> createLeaveCategory(@RequestBody LeaveCategoryVO leaveCategoryVO, @PathVariable("userName") String userName) {
		log.debug("LeavesController : createLeaveCategory Start");
		
		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(leaveService.createLeaveCategory(leaveCategoryVO, userName), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("LeavesController : createLeaveCategory End");
		return responseEntity;
	}


	@PostMapping("/addLeaveType/{userName}")
	public ResponseEntity<Object> createLeaveType(@RequestBody LeaveTypeVO leaveTypeVO, @PathVariable("userName") String userName) {
		log.debug("LeavesController : createLeaveType Start");
		
		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(leaveService.createLeaveType(leaveTypeVO, userName), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("LeavesController : createLeaveType End");
		return responseEntity;
	}

	
	@GetMapping("/getAllLeaveCategory")
	public ResponseEntity<Object> getAllLeaveCategory() {
		log.debug("LeavesController : getAllLeaveCategory Start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(leaveService.getAllLeaveCategory(), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("LeavesController : getAllLeaveCategory End");
		return responseEntity;
	}
	
	
	@GetMapping("/getAllLeaveTypeByCategory/{categoryId}")
	public ResponseEntity<Object> getAllLeaveTypeByCattegory(@PathVariable("categoryId") Integer categoryId) {
		log.debug("LeavesController : getAllLeaveTypeByCattegory Start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(leaveService.getAllLeaveTypeByCategory(categoryId), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("LeavesController : getAllLeaveTypeByCattegory End");
		return responseEntity;
	}
	
	@PostMapping("/addLeave")
	public ResponseEntity<Object> addLeave(@RequestBody LeaveVO leaveVO) {
		log.debug("LeavesController : addLeave Start");
		
		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(leaveService.addLeave(leaveVO), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("LeavesController : addLeave End");
		return responseEntity;
	}
	
	@GetMapping("/getAllLeaveByUser/{username}")
	public ResponseEntity<Object> getAllLeaveByUser(@PathVariable("username") String username) {
		log.debug("LeavesController : getAllLeaveByUser Start");

		ResponseEntity<Object> responseEntity = null;
		try {
			responseEntity = new ResponseEntity<>(leaveService.getAllLeaveOfUser(username), HttpStatus.OK);
		} catch (Exception e) {
			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
		}
		
		log.debug("LeavesController : getAllLeaveByUser End");
		return responseEntity;
	}
	
//	
//	
//	@GetMapping("/getAllSubMenuDetails")
//	public ResponseEntity<Object> getAllSubMenuDetails() {
//		log.debug("MenuAccessController : getAllSubMenuDetails Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(menuService.getAllSubMenuDetails(), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("MenuAccessController : getAllSubMenuDetails End");
//		return responseEntity;
//	}
//
//	
//	@GetMapping("/getAllMenuDetailsByRole/{userRole}")
//	public ResponseEntity<Object> getAllMenuDetailsByRole(@PathVariable("userRole") String userRole) {
//		log.debug("MenuAccessController : getAllMenuDetailsByRole Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(menuService.getAllMenuByUserRole(userRole), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("MenuAccessController : getAllMenuDetailsByRole End");
//		return responseEntity;
//	}


}
