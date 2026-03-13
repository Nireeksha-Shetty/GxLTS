package com.lts.userservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.SubMenuRole;
import com.lts.userservice.domain.UserRole;

import reactor.core.publisher.Flux;

@Repository
public interface UserRoleRepository extends ReactiveCrudRepository<UserRole, Integer> {
	
	Flux<UserRole> findByFkUserId(Integer fkUserId);
}

