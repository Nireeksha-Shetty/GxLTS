package com.lts.leaveservice.controller;

import java.util.Collections;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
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

import com.lts.leaveservice.domain.Leave;
import com.lts.leaveservice.modal.LeaveCategoryVO;
import com.lts.leaveservice.modal.LeaveTypeVO;
import com.lts.leaveservice.modal.LeaveVO;
import com.lts.leaveservice.service.LeaveService;

import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/leave")
@CrossOrigin("*")
public class LeaveController {
	
    static final Logger log = LogManager.getLogger(LeaveController.class);

    @Autowired
    LeaveService leaveService;
	
    @GetMapping("/getAllLeaveCategory")
    public Mono<ResponseEntity<List<LeaveCategoryVO>>> getAllLeaveCategory() {
        log.debug("LeaveController : getAllLeaveCategory Start");

        return leaveService.getAllLeaveCategory()
                .collectList()
                .map(leaveCategoryList -> new ResponseEntity<>(leaveCategoryList, HttpStatus.OK))
                .onErrorResume(e -> Mono.just(new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR)))
                .doFinally(signal -> log.debug("LeaveController : getAllLeaveCategory End"));
    }
    
    @GetMapping("/getAllLeaveTypeByCategory/{categoryId}")
    public Mono<ResponseEntity<List<LeaveTypeVO>>> getAllLeaveType(@PathVariable("categoryId") Integer categoryId) {
        log.debug("LeaveController : getAllLeaveType Start");

        return leaveService.getAllLeaveTypeByCategory(categoryId)
                .collectList()
                .map(leaveTypeList -> new ResponseEntity<>(leaveTypeList, HttpStatus.OK))
                .onErrorResume(e -> Mono.just(new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR)))
                .doFinally(signal -> log.debug("LeaveController : getAllLeaveType End"));
    }
    
    @GetMapping("/getAllLeaveOfUser/{username}")
    public Mono<ResponseEntity<List<Leave>>> getAllLeave(@PathVariable("username") String username) {
        log.debug("LeaveController : getAllLeaveType Start");

        return leaveService.getAllLeaveOfUser(username)
                .collectList()
                .map(leaveTypeList -> new ResponseEntity<>(leaveTypeList, HttpStatus.OK))
                .onErrorResume(e -> Mono.just(new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR)))
                .doFinally(signal -> log.debug("LeaveController : getAllLeaveType End"));
    }

    @PostMapping("/addLeave")
    public Mono<ResponseEntity<LeaveVO>> addLeave(@RequestBody LeaveVO leaveVO) {
        log.debug("LeaveController: addLeave Start");
        
        return leaveService.addLeave(leaveVO)
                .map(leaveVOResult -> new ResponseEntity<>(leaveVOResult, HttpStatus.OK))
                .onErrorResume(e -> {
                    log.error("Error occurred while adding leave: " + e.getMessage());
                    return Mono.just(new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR));
                })
                .doFinally(signal -> log.debug("LeaveController: addLeave End"));
    }
	
}
