package com.lts.userservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.Role;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface RoleRepository extends ReactiveCrudRepository<Role, Integer> {
    // Define custom methods if needed
	 Mono<Role> findById(Integer id);

	Mono<Role> findByRoleName(String userRole);
}