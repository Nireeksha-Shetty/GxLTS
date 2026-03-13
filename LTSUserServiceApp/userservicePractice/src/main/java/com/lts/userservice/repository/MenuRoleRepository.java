package com.lts.userservice.repository;

import org.springframework.data.ldap.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.Role;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface MenuRoleRepository extends ReactiveCrudRepository<MenuRole, Integer> {
    // Define custom methods if needed
    Flux<MenuRole> findByFkMenuId(Integer fkMenuId);

	Flux<MenuRole> findByFkRoleId(Integer id);
}