package com.lts.userservice.service.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.UserRole;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.UserProfileVO;
import com.lts.userservice.repository.RoleRepository;
import com.lts.userservice.repository.UserProfileRepository;
import com.lts.userservice.repository.UserRoleRepository;
import com.lts.userservice.service.UserProfileService;
import com.lts.userservice.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class UserProfileServiceImpl implements UserProfileService {

	@Autowired
	UserProfileRepository userProfileRepository;
	
	@Autowired
	RoleRepository roleRepository;
	
	@Autowired
	UserRoleRepository userRoleRepository;

	@Autowired
	CommonMapper commonMapper;

	static final Logger log = LogManager.getLogger(UserProfileServiceImpl.class);

	public Flux<UserProfileVO> getUserProfileByUserName(String userName) {
		System.out.println("Hii");
		return userProfileRepository.findByUsername(userName).flatMap(user -> {
			System.out.println(user.getId());
			Flux<UserRole> userRoles = userRoleRepository.findByFkUserId(user.getId());
			Flux<Role> roles = userRoles.flatMap(userRole -> roleRepository.findById(userRole.getFkRoleId()));
			return roles.collectList().map(roleList -> {
				user.setUserRole(Flux.fromIterable(roleList));
				UserProfileVO userProfileVO = commonMapper.mapToUserProfileVO(user);
				return userProfileVO;
			});
		});
	}

}