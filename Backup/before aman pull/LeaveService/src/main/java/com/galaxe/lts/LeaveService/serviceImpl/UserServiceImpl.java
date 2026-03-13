package com.galaxe.lts.LeaveService.serviceImpl;

import java.util.Comparator;

import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.StatusMasterVO;
import com.galaxe.lts.LeaveService.domain.UserDeptMasterVO;
import com.galaxe.lts.LeaveService.domain.UserOfficeLocationMasterVO;
import com.galaxe.lts.LeaveService.domain.UserRoleMasterVO;
import com.galaxe.lts.LeaveService.entity.StatusMaster;
import com.galaxe.lts.LeaveService.entity.UserDeptMaster;
import com.galaxe.lts.LeaveService.entity.UserOfficeLocationMaster;
import com.galaxe.lts.LeaveService.entity.UserRoleMaster;
import com.galaxe.lts.LeaveService.repository.StatusMasterRepository;
import com.galaxe.lts.LeaveService.repository.UserDeptMasterRepository;
import com.galaxe.lts.LeaveService.repository.UserOfficeLocationMasterRepository;
import com.galaxe.lts.LeaveService.repository.UserRoleMasterRepository;
import com.galaxe.lts.LeaveService.service.StatusMasterService;
import com.galaxe.lts.LeaveService.service.UserService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class UserServiceImpl implements UserService {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	UserOfficeLocationMasterRepository 	userOfficeLocationMasterRepository;
	
	@Autowired
	UserDeptMasterRepository userDeptMasterRepository;
	
	@Autowired
	UserRoleMasterRepository userRoleMasterRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Flux<UserOfficeLocationMasterVO> getAllOfficeLocation() {
		LOGGER.info("UserServiceImpl: getAllOfficeLocation() Started");

		return userOfficeLocationMasterRepository.findAll().filter(location -> location.isEnabled())
				.sort(Comparator.comparing(UserOfficeLocationMaster::getId)).flatMap(locationMaster -> {
					UserOfficeLocationMasterVO userOfficeLocationMasterVO = commonMapper.mapUserOfficeLocationMasterFromBO(locationMaster);
					return Mono.just(userOfficeLocationMasterVO);
				}).doOnTerminate(() -> {
					LOGGER.info("UserServiceImpl: getAllOfficeLocation() Completed");
				});
	}

	@Override
	public Flux<UserDeptMasterVO> getAllDepartment() {
		LOGGER.info("UserServiceImpl: getAllDepartment() Started");

		return userDeptMasterRepository.findAll().filter(department -> department.isEnabled())
				.sort(Comparator.comparing(UserDeptMaster::getId)).flatMap(departmentMaster -> {
					UserDeptMasterVO userDeptMasterVO = commonMapper.mapUserDeptMasterFromBO(departmentMaster);
					return Mono.just(userDeptMasterVO);
				}).doOnTerminate(() -> {
					LOGGER.info("UserServiceImpl: getAllDepartment() Completed");
				});
	}

	@Override
	public Flux<UserRoleMasterVO> getAllRole() {
		LOGGER.info("UserServiceImpl: getAllRole() Started");

		return userRoleMasterRepository.findAll().filter(role -> role.isEnabled())
				.sort(Comparator.comparing(UserRoleMaster::getId)).flatMap(roleMaster -> {
					UserRoleMasterVO userRoleMasterVO = commonMapper.mapUserRoleMasterFromBO(roleMaster);
					return Mono.just(userRoleMasterVO);
				}).doOnTerminate(() -> {
					LOGGER.info("UserServiceImpl: getAllRole() Completed");
				});
	}
	


}
