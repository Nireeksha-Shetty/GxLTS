package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.StatusMasterVO;
import com.galaxe.lts.LeaveService.domain.UserDeptMasterVO;
import com.galaxe.lts.LeaveService.domain.UserOfficeLocationMasterVO;
import com.galaxe.lts.LeaveService.domain.UserRoleMasterVO;
import com.galaxe.lts.LeaveService.entity.UserOfficeLocationMaster;

import reactor.core.publisher.Flux;

public interface UserService {
	
	Flux<UserOfficeLocationMasterVO> getAllOfficeLocation();
	
	Flux<UserDeptMasterVO> getAllDepartment();
	
	Flux<UserRoleMasterVO> getAllRole();
	
}
