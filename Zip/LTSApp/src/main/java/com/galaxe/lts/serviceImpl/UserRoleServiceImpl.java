package com.galaxe.lts.serviceImpl;

import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.galaxe.common.utils.mapper.CommonMapper;
import com.galaxe.lts.domain.Role;
import com.galaxe.lts.modal.RoleVO;
import com.galaxe.lts.repository.UserRoleRepository;
import com.galaxe.lts.service.UserRoleService;

@Service
public class UserRoleServiceImpl implements UserRoleService{
	
	@Autowired
	UserRoleRepository userRoleRepository;
	
	@Autowired
	CommonMapper commonMapper;
	
	static final Logger log = LogManager.getLogger(UserRoleServiceImpl.class);

	@Override
	public List<RoleVO> getRole() {
		log.debug("UserRoleServiceImpl : getRole Start");
		
		List<Role> userRole = userRoleRepository.findAll();
		List<RoleVO> userRoleVO = commonMapper.mapRoleListFromBO(userRole);
		
		log.debug("UserRoleServiceImpl : getRole Start");
		return userRoleVO;
	}

}
