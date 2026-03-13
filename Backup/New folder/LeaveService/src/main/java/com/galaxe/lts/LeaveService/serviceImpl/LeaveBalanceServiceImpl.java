package com.galaxe.lts.LeaveService.serviceImpl;

import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.repository.LeaveBalanceRepository;
import com.galaxe.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.HolidayResponse;
import com.galaxe.lts.LeaveService.responseModal.HolidayVO;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.responseModal.UserProfileVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.LeaveBalanceService;
import com.galaxe.lts.LeaveService.service.LeaveCategoryMasterService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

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
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;
	
	@Autowired
	CommonMapper commonMapper;

	
	@Override
	public Flux<LeaveBalanceVO> getLeaveBalanceByEmpCode(String empCode) {
	    LOGGER.info("LeaveBalanceServiceImpl: getLeaveBalanceByEmpCode() Started");

	    return webClientBuilder.build()
	            .get()
	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
	            .retrieve()
	            .bodyToMono(UserResponse.class)
	            .flatMapMany(userResponse -> {
	                UserProfileVO user = userResponse.getData();
	                return leaveBalanceRepository.findByUserId(user.getId())
	                        .flatMap(leave -> {
	                            return leaveSubCategoryMasterRepository.findById(leave.getLeaveId())
	                                    .map(leaveSubCategoryMaster -> {
	                                        LeaveBalanceVO leaveBalanceVO = commonMapper.mapLeaveBalanceFromBO(leave);
	                                        leaveBalanceVO.setLeaveType(leaveSubCategoryMaster.getLeaveSubCategory());
	                                        return leaveBalanceVO;
	                                    });
	                        });
	            })
	            .sort(Comparator.comparing(LeaveBalanceVO::getLeaveType))
	            .doFinally(signalType -> {
	                LOGGER.info("LeaveBalanceServiceImpl: getLeaveBalanceByEmpCode() Completed");
	            });
	}


}
