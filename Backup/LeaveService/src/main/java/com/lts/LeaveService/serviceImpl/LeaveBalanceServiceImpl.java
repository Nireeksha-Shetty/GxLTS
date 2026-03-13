package com.lts.LeaveService.serviceImpl;

import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.lts.LeaveService.LeaveServiceApplication;
import com.lts.LeaveService.common.utils.Constants;
import com.lts.LeaveService.domain.LeaveBalanceVO;
import com.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.lts.LeaveService.entity.LeaveBalance;
import com.lts.LeaveService.entity.LeaveCategoryMaster;
import com.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.lts.LeaveService.repository.LeaveBalanceRepository;
import com.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.lts.LeaveService.responseModal.HolidayResponse;
import com.lts.LeaveService.responseModal.HolidayVO;
import com.lts.LeaveService.responseModal.RoleResponse;
import com.lts.LeaveService.responseModal.RoleVO;
import com.lts.LeaveService.responseModal.UserProfileVO;
import com.lts.LeaveService.responseModal.UserResponse;
import com.lts.LeaveService.service.LeaveBalanceService;
import com.lts.LeaveService.service.LeaveCategoryMasterService;
import com.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveBalanceServiceImpl implements LeaveBalanceService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;
	
	@Autowired
	CommonMapper commonMapper;

	
	@Override
	public Flux<LeaveBalanceVO> getLeaveBalanceByEmpCode(String empCode) {
	    LOGGER.info("LeaveBalanceServiceImpl: getLeaveBalanceByEmpCode() Started");

	    return webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class)
	            .flatMapMany(userResponse -> {
	                UserProfileVO user = userResponse.getData();
	                return leaveBalanceRepository.findByUserId(user.getId()).map(leave -> commonMapper.mapLeaveBalanceFromBO(leave));
	            })
	            .doFinally(signalType -> {
	                LOGGER.info("LeaveBalanceServiceImpl: getLeaveBalanceByEmpCode() Completed");
	            });
	}


}
