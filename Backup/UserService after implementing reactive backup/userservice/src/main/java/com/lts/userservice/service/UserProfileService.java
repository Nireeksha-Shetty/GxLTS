package com.lts.userservice.service;

import java.util.List;

import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.modal.UserProfileVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface UserProfileService {
	
	Flux<UserProfileVO> getUserProfileByUserName(String userName);
    
}