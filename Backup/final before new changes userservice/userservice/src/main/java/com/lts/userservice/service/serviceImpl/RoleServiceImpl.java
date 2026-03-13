package com.lts.userservice.service.serviceImpl;

import java.util.Comparator;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.lts.userservice.domain.Role;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.repository.MenuRepository;
import com.lts.userservice.repository.RoleRepository;
import com.lts.userservice.service.RoleService;
import com.lts.userservice.service.UserProfileService;
import com.lts.userservice.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class RoleServiceImpl implements RoleService {
	
	@Autowired
	RoleRepository roleRepository;
	
	@Autowired
	CommonMapper commonMapper;

	@Override
	public Flux<RoleVO> getAllRoles() {
		return roleRepository.findAll()
				.sort(Comparator.comparing(Role::getId)).flatMap(role -> {
					RoleVO roleVO = commonMapper.mapRoleFromBO(role);
					return Mono.just(roleVO);
				});
	}

	@Override
	public Mono<RoleVO> getRoleById(Integer id) {
	    return roleRepository.findById(id)
	            .map(commonMapper::mapRoleFromBO)
	            .map(Mono::just)
	            .defaultIfEmpty(Mono.empty())
	            .flatMap(mono -> mono);
	}
	
	@Override
	public Mono<RoleVO> getRoleByName(String name) {
		System.out.println("role entered");
	    return roleRepository.findByRoleName(name)
	            .map(commonMapper::mapRoleFromBO)
	            .map(Mono::just)
	            .defaultIfEmpty(Mono.empty())
	            .flatMap(mono -> mono);
	}

}
