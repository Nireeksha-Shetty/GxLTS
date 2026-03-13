package com.lts.userservice.repository;

import java.util.List;

import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.UserProfile;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface UserProfileRepository extends ReactiveCrudRepository<UserProfile, Integer> {

	Mono<UserProfile> findByUsername(String username);

	Mono<UserProfile> findByEmpCode(String empCode);

	@Query("SELECT DISTINCT up.* " + "FROM USER_PROFILE up "
			+ "WHERE up.id IN (SELECT DISTINCT aa.manager_id FROM APPROVING_AUTHORITIES aa)")
	Flux<UserProfile> findUsersWithManagers();
}