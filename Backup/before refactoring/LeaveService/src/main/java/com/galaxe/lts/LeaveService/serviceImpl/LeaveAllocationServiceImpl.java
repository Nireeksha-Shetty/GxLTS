package com.galaxe.lts.LeaveService.serviceImpl;

import java.util.Comparator;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.LeaveAllocationVO;
import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.domain.LeaveConsumedVO;
import com.galaxe.lts.LeaveService.entity.LeaveAllocation;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;
import com.galaxe.lts.LeaveService.repository.LeaveAllocationRepository;
import com.galaxe.lts.LeaveService.repository.LeaveBalanceRepository;
import com.galaxe.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.galaxe.lts.LeaveService.responseModal.UserProfileVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.LeaveAllocationService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;

@Service
public class LeaveAllocationServiceImpl implements LeaveAllocationService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveAllocationRepository leaveAllocationRepository;

	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Flux<LeaveAllocationVO> getLeaveAllocationByEmpCode(String empCode) {
		LOGGER.info("LeaveAllocationServiceImpl: getLeaveAlloactionByEmpCode() Started");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					UserProfileVO user = userResponse.getData();
					return leaveAllocationRepository.findByUserId(user.getId()).flatMap(leave -> {
						return leaveSubCategoryMasterRepository.findById(leave.getLeaveId())
								.map(leaveSubCategoryMaster -> {
									LeaveAllocationVO leaveAllocationVO = commonMapper.mapLeaveAlloactionFromBO(leave);
									leaveAllocationVO.setLeaveType(leaveSubCategoryMaster.getLeaveSubCategory());
									return leaveAllocationVO;
								});
					});
				}).sort(Comparator.comparing(LeaveAllocationVO::getId)).doFinally(signalType -> {
					LOGGER.info("LeaveAllocationServiceImpl: getLeaveAlloactionByEmpCode() Completed");
				});
	}

	@Override
	public Flux<LeaveConsumedVO> getAllLeaveConsumedByEmpCode(String empCode) {
		LOGGER.info("LeaveAllocationServiceImpl: getAllLeaveConsumedByEmpCode() Started");

		return webClientBuilder.build().get()
		        .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
		        .bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
		            UserProfileVO user = userResponse.getData();

		            Flux<LeaveAllocation> leaveAllocationFlux = leaveAllocationRepository.findByUserId(user.getId());
		            Flux<LeaveBalance> leaveBalanceFlux = leaveBalanceRepository.findByUserId(user.getId());

		            return Flux.zip(leaveAllocationFlux, leaveBalanceFlux)
		                    .flatMap(tuple -> {
		                    	System.out.println(tuple);
		                        LeaveAllocation leave = tuple.getT1();
		                        LeaveBalance leaveBalanceData = tuple.getT2();

		                        return leaveSubCategoryMasterRepository.findById(leave.getLeaveId())
		                                .map(leaveSubCategoryMaster -> {
		                                    LeaveConsumedVO leaveConsumedVO = new LeaveConsumedVO();
		                                    leaveConsumedVO.setUserId(user.getId());
		                                    leaveConsumedVO.setLeaveType(leaveSubCategoryMaster.getLeaveSubCategory());
		                                    leaveConsumedVO.setNoOfLeaveInDays(leave.getNoOfLeaveInDays() - leaveBalanceData.getBalanceLeave());
		                                    return leaveConsumedVO;
		                                });
		                    });
		        })
		        .groupBy(LeaveConsumedVO::getLeaveType)
		        .flatMap(group -> group.reduce((leaveType1, leaveType2) -> {
		            leaveType1.setNoOfLeaveInDays(leaveType1.getNoOfLeaveInDays() + leaveType2.getNoOfLeaveInDays());
		            return leaveType1;
		        }))
		        .sort(Comparator.comparing(LeaveConsumedVO::getLeaveType))
		        .doFinally(signalType -> {
		            LOGGER.info("LeaveAllocationServiceImpl: getAllLeaveConsumedByEmpCode() Completed");
		        });
	}
}
