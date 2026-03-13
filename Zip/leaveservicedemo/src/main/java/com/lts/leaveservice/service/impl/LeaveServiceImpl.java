package com.lts.leaveservice.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.lts.leaveservice.domain.Leave;
import com.lts.leaveservice.domain.LeaveCategory;
import com.lts.leaveservice.domain.LeaveType;
import com.lts.leaveservice.modal.LeaveCategoryVO;
import com.lts.leaveservice.modal.LeaveTypeVO;
import com.lts.leaveservice.modal.LeaveVO;
import com.lts.leaveservice.modal.UserProfile;
import com.lts.leaveservice.modal.UserResponse;
import com.lts.leaveservice.repository.LeaveCategoryRepository;
import com.lts.leaveservice.repository.LeaveRepository;
import com.lts.leaveservice.repository.LeaveTypeRepository;
import com.lts.leaveservice.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;


@Service
public class LeaveServiceImpl implements com.lts.leaveservice.service.LeaveService {
	
	static final Logger log = LogManager.getLogger(LeaveServiceImpl.class);
	
	  private final WebClient.Builder webClientBuilder;

	    @Autowired
	    public LeaveServiceImpl(WebClient.Builder webClientBuilder) {
	        this.webClientBuilder = webClientBuilder;
	    }

	@Autowired
	LeaveCategoryRepository leaveCategoryRepository;

	@Autowired
	LeaveTypeRepository leaveTypeRepository;
	
	@Autowired
	LeaveRepository leaveRepository;
	
	@Autowired
	CommonMapper commonMapper;

//	@Override
//	public Flux<LeaveCategoryVO> getAllLeaveCategory() {
//		// TODO Auto-generated method stub
//		return null;
//	}
	
	public Flux<LeaveCategoryVO> getAllLeaveCategory() {
	    return leaveCategoryRepository.findAll()
	            .sort(Comparator.comparing(LeaveCategory::getId)) 
	            .flatMap(leaveCategory -> {
	                LeaveCategoryVO leaveCategoryVO = commonMapper.mapLeaveCategoryFromBO(leaveCategory);
	                return Mono.just(leaveCategoryVO);
	            });
	}
	 

	@Override
	public Flux<LeaveTypeVO> getAllLeaveTypeByCategory(Integer categoryId) {
		
		 return leaveTypeRepository.findByFkLeaveCategoryId(categoryId)
		            .sort(Comparator.comparing(LeaveType::getId)) 
		            .flatMap(leaveType -> {
		                LeaveTypeVO leaveTypeVO = commonMapper.mapLeaveTypeFromBO(leaveType);
		                return Mono.just(leaveTypeVO);
		            });
	}


//	@Override
//	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
//	    String username = leaveVO.getUsername();
//
//	    return webClientBuilder.build()
//	        .get()
//	        .uri("http://localhost:8081/user/getUserByName/?username=" + username)
//	        .retrieve()
//	        .bodyToMono(UserProfile.class)
//	        .flatMap(user -> {
//	            if (user != null) {
//	                leaveVO.setUserId(user.getId());
//	                leaveVO.setMessage("Leave added successfully");
//	            } else {
//	                leaveVO.setMessage("User not found");
//	            }
//	            return Mono.just(leaveVO);
//	        });
//	}
	
	@Override
	public Mono<Leave> addLeave(Leave leave) {
	    String username = leave.getUsername();

	    return webClientBuilder.build()
	        .get()
	        .uri("http://localhost:8081/user/getUserByName/" + username)
	        .retrieve()
	        .bodyToMono(UserResponse.class)
	        .flatMap(response -> {
	            if (response != null && response.getData() != null && !response.getData().isEmpty()) {
	                UserProfile user = response.getData().get(0);
	                System.out.println("User found: " + user);
	                leave.setUserId(user.getId());
	                System.out.println("User: " + leave);
	                return leaveRepository.save(leave); // Return the Mono from the save operation
	            } else {
	                // Handle the case when the user is not found
	                return Mono.empty(); // Return an empty Mono
	            }
	        });
	}
	


}
