package com.lts.userservice.repository;

import java.util.List;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.UserProfile;

import reactor.core.publisher.Flux;

@Repository
public interface UserProfileRepository extends ReactiveCrudRepository<UserProfile, Integer> {
	
	Flux<UserProfile> findByUsername(String username);
	
}