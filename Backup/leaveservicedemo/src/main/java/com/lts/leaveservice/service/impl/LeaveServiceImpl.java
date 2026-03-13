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
	
//	@Override
//	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
//	    String username = leaveVO.getUsername();
//	    return webClientBuilder.build()
//	        .get()
//	        .uri("http://localhost:8081/user/getUserByName/" + username)
//	        .retrieve()
//	        .bodyToMono(UserResponse.class)
//	        .flatMap(response -> {
//	            if (response != null && response.getData() != null && !response.getData().isEmpty()) {
//	                UserProfile user = response.getData().get(0);
//	                System.out.println("User found: " + user);
//	                leaveVO.setUserId(user.getId());
//	                leaveVO.setMessage("Leave added successfully");
//	                return (
//	                		leaveRepository.save(commonMapper.mapLeaveFromVO(leaveVO));
//	                		leaveVO);
//	            } else {
//	            	  return Mono.just(leaveVO);
//	            }
//	        });
//	}
	
	@Override
	public Mono<LeaveVO> addLeave(LeaveVO leaveVO) {
	    String username = leaveVO.getUsername();
	    
	    return webClientBuilder.build()
	        .get()
	        .uri("http://localhost:8081/user/getUserByName/" + username)
	        .retrieve()
	        .bodyToMono(UserResponse.class)
	        .flatMap(response -> {
	            if (response != null && response.getData() != null && !response.getData().isEmpty()) {
	                UserProfile user = response.getData().get(0);
	                System.out.println("User found: " + user);
	                leaveVO.setUserId(user.getId());
	                leaveVO.setMessage("Leave added successfully");
	                
	                // Save the leave and wrap it with leaveVO in a Tuple
	                return leaveRepository.save(commonMapper.mapLeaveFromVO(leaveVO))
	                    .zipWith(Mono.just(leaveVO))
	                    .map(tuple -> tuple.getT2()); // Extract the leaveVO from the Tuple
	            } else {
	                return Mono.just(leaveVO);
	            }
	        });
	}


	@Override
	public Mono<LeaveVO> cancelLeave(LeaveVO leaveVO) {
		return null;
	}


	@Override
	public Flux<Leave> getAllLeaveOfUser(String userName) {
	    return webClientBuilder.build()
	        .get()
	        .uri("http://localhost:8081/user/getUserByName/" + userName)
	        .retrieve()
	        .bodyToMono(UserResponse.class)
	        .flatMapMany(response -> {
	            if (response != null && response.getData() != null && !response.getData().isEmpty()) {
	                UserProfile user = response.getData().get(0);
	                
	                // Print the user ID before calling leaveRepository.findByUserId
	                System.out.println("Fetching Leave for User ID: " + user.getId());
	                
	                System.out.println(leaveRepository.findByUserId(user.getId()));
	                
	                return leaveRepository.findByUserId(user.getId())
	                		.doOnNext(user1 -> {
	    			            System.out.println("User found: " + user1);
	    			        })
	                    .flatMap(leave -> {
	                        // Fetch and set the leaveType for each Leave object
	                        
	                        // Logging the leave
	                        System.out.println("leave: " + leave);

	                        return leaveTypeRepository.findById(leave.getLeaveTypeId())
	                            .map(leaveType -> {
	                                System.out.println("leaveType: " + leaveType);
	                                leave.setLeaveType(Mono.just(leaveType)); // Set the LeaveType as Mono<LeaveType>

	                                // Logging the leaveType and leave
	                                System.out.println("leaveType: " + leaveType);
	                                System.out.println("leave: " + leave);

	                                return leave;
	                            });
	                    });
	            } else {
	                // Return an empty Flux if the user is not found.
	                return Flux.empty();
	            }
	        });
	}
	


}
