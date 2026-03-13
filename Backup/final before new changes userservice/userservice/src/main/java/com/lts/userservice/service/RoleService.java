package com.lts.userservice.service;

import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface RoleService {

	Flux<RoleVO> getAllRoles();
	
	Mono<RoleVO> getRoleById(Integer id);
	
	Mono<RoleVO> getRoleByName(String role);
	
}
