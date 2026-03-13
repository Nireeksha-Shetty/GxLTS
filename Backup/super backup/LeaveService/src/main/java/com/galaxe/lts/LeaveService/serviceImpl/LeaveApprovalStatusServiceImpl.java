package com.galaxe.lts.LeaveService.serviceImpl;
//package com.lts.LeaveService.serviceImpl;
//
//import java.util.List;
//import com.lts.LeaveService.LeaveServiceApplication;
//import com.lts.LeaveService.common.utils.Constants;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.web.reactive.function.client.WebClient;
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import com.lts.LeaveService.modal.LeaveVO;
//import com.lts.LeaveService.repository.LeaveApprovalStatusRepository;
//import com.lts.LeaveService.repository.LeaveRepository;
//import com.lts.LeaveService.repository.LeaveTypeRepository;
//import com.lts.LeaveService.responseModal.UserProfileVO;
//import com.lts.LeaveService.responseModal.UserResponse;
//import com.lts.LeaveService.service.LeaveApprovalStatusService;
//import com.lts.LeaveService.service.LeaveService;
//import com.lts.LeaveService.utils.mapper.CommonMapper;
//
//import reactor.core.publisher.Flux;
//
//public class LeaveApprovalStatusServiceImpl implements LeaveApprovalStatusService{
//	
//	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);
//
//	
//	private final WebClient.Builder webClientBuilder;
//
//	@Autowired
//	public LeaveApprovalStatusServiceImpl(WebClient.Builder webClientBuilder) {
//		this.webClientBuilder = webClientBuilder;
//	}
//	
//	@Autowired
//	LeaveRepository leaveRepository;
//
//	@Autowired
//	LeaveApprovalStatusRepository leaveApprovalStatusRepository;
//
//	@Autowired
//	CommonMapper commonMapper;
//
//
//	@Override
//	public Flux<LeaveVO> getLeaveRequestsForManagerApprovals(String empCode) {
//	    LOGGER.info("LeaveApprovalStatusServiceImpl: getLeaveRequestsForManagerApprovals Started");
//
//	    return webClientBuilder.build()
//	            .get()
//	            .uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empCode)
//	            .retrieve()
//	            .bodyToMono(UserResponse.class)
//	            .flatMapMany(userResponse -> {
//	                if (userResponse != null && userResponse.getData() != null) {
//	                    UserProfileVO user = userResponse.getData();
//	                    return leaveApprovalStatusRepository.findByFkManagerIdAndManagerStatus(user.getId(), 0)
//	                            .flatMap(leaveApprovalStatus -> leaveRepository.findById(leaveApprovalStatus.getFkLeaveId())
//	                                    .map(leave -> commonMapper.mapLeaveFromBO(leave)) 
//	                            );
//	                }
//	                return Flux.empty(); 
//	            });
//	}
//
//
//	@Override
//	public Flux<LeaveVO> getLeaveRequestsForAccountHeadApprovals(String empCode) {
//	    LOGGER.info("LeaveApprovalStatusServiceImpl: getLeaveRequestsForAccountHeadApprovals Started");
//
//	    return webClientBuilder.build()
//	            .get()
//	            .uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empCode)
//	            .retrieve()
//	            .bodyToMono(UserResponse.class)
//	            .flatMapMany(userResponse -> {
//	                if (userResponse != null && userResponse.getData() != null) {
//	                    UserProfileVO user = userResponse.getData();
//	                    return leaveApprovalStatusRepository.findByFkAccountHeadIdAndAccountHeadStatus(user.getId(), 0)
//	                            .flatMap(leaveApprovalStatus -> leaveRepository.findById(leaveApprovalStatus.getFkLeaveId())
//	                                    .map(leave -> commonMapper.mapLeaveFromBO(leave)) 
//	                            );
//	                }
//	                return Flux.empty(); 
//	            });
//	}
//
//	@Override
//	public Flux<LeaveVO> getLeaveRequestsForHrHeadApprovals(String empCode) {
//		  LOGGER.info("LeaveApprovalStatusServiceImpl: getLeaveRequestsForHrHeadApprovals Started");
//
//		    return webClientBuilder.build()
//		            .get()
//		            .uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empCode)
//		            .retrieve()
//		            .bodyToMono(UserResponse.class)
//		            .flatMapMany(userResponse -> {
//		                if (userResponse != null && userResponse.getData() != null) {
//		                    UserProfileVO user = userResponse.getData();
//		                    return leaveApprovalStatusRepository.findByFkAccountHeadIdAndAccountHeadStatus(user.getId(), 0)
//		                            .flatMap(leaveApprovalStatus -> leaveRepository.findById(leaveApprovalStatus.getFkLeaveId())
//		                                    .map(leave -> commonMapper.mapLeaveFromBO(leave)) 
//		                            );
//		                }
//		                return Flux.empty(); 
//		            });
//	}
//
//	@Override
//	public Flux<LeaveVO> getLeaveRequestsForIndiaHeadApprovals(String empCode) {
//		 LOGGER.info("LeaveApprovalStatusServiceImpl: getLeaveRequestsForIndiaHeadApprovals Started");
//
//		    return webClientBuilder.build()
//		            .get()
//		            .uri(Constants.USER_SERVICE_URL + "user/getUserByEmpCode/" + empCode)
//		            .retrieve()
//		            .bodyToMono(UserResponse.class)
//		            .flatMapMany(userResponse -> {
//		                if (userResponse != null && userResponse.getData() != null) {
//		                    UserProfileVO user = userResponse.getData();
//		                    return leaveApprovalStatusRepository.findByFkAccountHeadIdAndAccountHeadStatus(user.getId(), 0)
//		                            .flatMap(leaveApprovalStatus -> leaveRepository.findById(leaveApprovalStatus.getFkLeaveId())
//		                                    .map(leave -> commonMapper.mapLeaveFromBO(leave)) 
//		                            );
//		                }
//		                return Flux.empty(); 
//		            });
//	}
//
//	@Override
//	public Flux<LeaveVO> approveLeaveRequestsForManager(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//	@Override
//	public Flux<LeaveVO> approveLeaveRequestsForAccountHead(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//	@Override
//	public Flux<LeaveVO> approveLeaveRequestsForIndiaHead(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//	@Override
//	public Flux<LeaveVO> approveLeaveRequestsForHrHead(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//	@Override
//	public Flux<LeaveVO> rejectLeaveRequestsForManager(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//	@Override
//	public Flux<LeaveVO> rejectLeaveRequestsForAccountHead(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//	@Override
//	public Flux<LeaveVO> rejectLeaveRequestsForIndiaHead(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//	@Override
//	public Flux<LeaveVO> rejectLeaveRequestsForHrHead(List<LeaveVO> leaveRequests) {
//		// TODO Auto-generated method stub
//		return null;
//	}
//
//}
