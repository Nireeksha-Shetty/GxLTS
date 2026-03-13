package com.lts.userservice.repository;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;

import com.lts.userservice.domain.DisplayMode;
import com.lts.userservice.domain.Menu;

import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.modal.DisplayModeVO;

import reactor.core.publisher.Mono;

@Repository
public interface DisplayModeRepository extends ReactiveCrudRepository<DisplayMode, Integer> {
	
    DisplayMode findByUser(UserProfile user);

	Mono<DisplayMode> findByUserId(Integer id);

}
