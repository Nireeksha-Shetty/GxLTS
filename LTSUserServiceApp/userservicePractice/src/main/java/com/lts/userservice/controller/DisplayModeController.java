//package com.lts.userservice.controller;
//
//import org.apache.logging.log4j.LogManager;
//import org.apache.logging.log4j.Logger;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.CrossOrigin;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PutMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//import com.lts.userservice.modal.DisplayModeVO;
//import com.lts.userservice.service.DisplayModeService;
//
//@RestController
//@RequestMapping("/displayMode")
//@CrossOrigin("*")
//public class DisplayModeController {
//	static final Logger log = LogManager.getLogger(DisplayModeController.class);
//
//	@Autowired
//	DisplayModeService displayService;
//
//	@PutMapping("/updateDisplayMode/{empcode}")
//	public ResponseEntity<Object> updateDisplayMode(@RequestBody DisplayModeVO displayModeVO, @PathVariable("empcode") String empCode){
//		log.debug("DisplayModeController : updateDisplayMode Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(displayService.updateDisplayMode(displayModeVO, empCode), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//
//		log.debug("DisplayModeController : updateDisplayMode End");
//		return responseEntity;
//		
//	}
//	@GetMapping("/getMode/{empcode}")
//	public ResponseEntity<Object> getDisplayMode(@PathVariable("empcode") String empCode) {
//		log.debug("DisplayModeController : getDisplayMode Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(displayService.getDisplayMode(empCode), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//
//		log.debug("DisplayModeController : getDisplayMode End");
//		return responseEntity;
//	}
//
//}
