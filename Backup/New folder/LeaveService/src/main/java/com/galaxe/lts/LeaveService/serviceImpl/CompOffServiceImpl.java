package com.galaxe.lts.LeaveService.serviceImpl;
//package com.lts.LeaveService.serviceImpl;
//
//import java.time.LocalDate;
//import java.util.List;
//
//import com.lts.LeaveService.LeaveServiceApplication;
//import org.apache.logging.log4j.LogManager;
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//import org.springframework.web.reactive.function.client.WebClient;
//
//import com.lts.LeaveService.common.utils.Constants;
//import com.lts.LeaveService.enums.CompOffStatus;
//import com.lts.LeaveService.enums.LeaveStatus;
//import com.lts.LeaveService.modal.CompOffVO;
//import com.lts.LeaveService.modal.LeaveCategoryVO;
//import com.lts.LeaveService.modal.LeaveTypeVO;
//import com.lts.LeaveService.modal.LeaveVO;
//import com.lts.LeaveService.repository.CompOffRepository;
//import com.lts.LeaveService.repository.LeaveCategoryRepository;
//import com.lts.LeaveService.responseModal.UserProfileVO;
//import com.lts.LeaveService.responseModal.UserResponse;
//import com.lts.LeaveService.service.CompOffService;
//import com.lts.LeaveService.service.LeaveService;
//import com.lts.LeaveService.utils.mapper.CommonMapper;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//@Service
//public class CompOffServiceImpl implements CompOffService {
//
//	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);
//
//	@Autowired
//	CompOffRepository compOffRepository;
//
//	@Autowired
//	CommonMapper commonMapper;
//
//	private final WebClient.Builder webClientBuilder;
//
//	@Autowired
//	public CompOffServiceImpl(WebClient.Builder webClientBuilder) {
//		this.webClientBuilder = webClientBuilder;
//	}
//
//	@Override
//	public Mono<CompOffVO> addCompOffRequestByEmployee(CompOffVO compOffVO) {
//		LOGGER.info("CompOffServiceImpl: addCompOffRequestByEmployee Started");
//		String username = compOffVO.getUsername();
//		System.out.println("kjkjk");
//		System.out.println(username);
//		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + username).retrieve()
//				.bodyToMono(UserResponse.class).flatMap(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						compOffVO.setUserId(user.getId());
//						compOffVO.setStatus(0);
//						compOffVO.setRegisteredOn(LocalDate.now());
//						System.out.println(compOffVO);
//						return compOffRepository.save(commonMapper.mapCompOffFromVO(compOffVO))
//								.map(savedTravelRequest -> {
//									compOffVO.setMessage("Comp-Off added successfully");
//									LOGGER.info("CompOff Request By Employee : " + compOffVO);
//									return compOffVO;
//								});
//					} else {
//						return Mono.just(compOffVO);
//					}
//				});
//	}
//
//	@Override
//	public Flux<CompOffVO> getAllCompOffRequestOfEmployee(String userName) {
//		LOGGER.info("CompOffServiceImpl: addCompOffRequestByEmployee Started");
//		return webClientBuilder.build().get().uri(Constants.USER_SERVICE_URL+"user/getUserByName/" + userName).retrieve()
//				.bodyToMono(UserResponse.class).flatMapMany(response -> {
//					if (response != null && response.getData() != null) {
//						UserProfileVO user = response.getData();
//						return compOffRepository.findByUserId(user.getId()).flatMap(compOff -> {
//							CompOffVO compOffVO = commonMapper.mapCompOffFromBO(compOff);
//							compOffVO.setCompOffStatus(mapToCompOffStatusEnum(compOff.getStatus()));
//							String username = user.getFirstName() + " "
//									+ user.getLastName();
//							compOffVO.setUsername(username);
//							return webClientBuilder.build().get()
//									.uri(Constants.USER_SERVICE_URL+"user/getUserById/" + compOff.getApproverId()).retrieve()
//									.bodyToMono(UserResponse.class).map(approverResponse -> {
//										if (approverResponse != null && approverResponse.getData() != null) {
//											String approverName = approverResponse.getData().getFirstName() + " "
//													+ approverResponse.getData().getLastName();
//											compOffVO.setApproverName(approverName);
//										}
////										LOGGER.info("All CompOff Request Of Employee : " + compOffVO);
//										return compOffVO;
//									});
//							
//						}).collectSortedList(
//								(compOff1, compOff2) -> Integer.compare(compOff1.getId(), compOff2.getId()))
//								.flatMapMany(Flux::fromIterable);
//					} else {
//						LOGGER.info("Failed to fetch All CompOff Request Of Employee");
//						return Flux.empty();
//					}
//				});
//	}
//
//	private CompOffStatus mapToCompOffStatusEnum(int status) {
//		LOGGER.info("CompOffServiceImpl: addCompOffRequestByEmployee Started");
//		switch (status) {
//		case 0:
//			LOGGER.info("CompOff Status : " + CompOffStatus.PENDING);
//			return CompOffStatus.PENDING;
//		case 1:
//			LOGGER.info("CompOff Status : " + CompOffStatus.Comp_Off_APPROVED_BY_MANAGER);
//			return CompOffStatus.Comp_Off_APPROVED_BY_MANAGER;
//		case 2:
//			LOGGER.info("CompOff Status : " + CompOffStatus.Comp_Off_APPROVED_BY_ADMIN);
//			return CompOffStatus.Comp_Off_APPROVED_BY_ADMIN;
//		case 3:
//			LOGGER.info("CompOff Status : " + CompOffStatus.ASSIGNED_TO_ACCOUNT_HEAD);
//			return CompOffStatus.ASSIGNED_TO_ACCOUNT_HEAD;
//		case 4:
//			LOGGER.info("CompOff Status : " + CompOffStatus.Comp_Off_APPROVED_BY_ACCOUNT_HEAD);
//			return CompOffStatus.Comp_Off_APPROVED_BY_ACCOUNT_HEAD;
//		case 5:
//			LOGGER.info("CompOff Status : " + CompOffStatus.REJECTED);
//			return CompOffStatus.REJECTED;
//		default:
//			LOGGER.info("Error : Invalid display mode value: " + status);
//			throw new IllegalArgumentException("Invalid display mode value: " + status);
//		}
//	}
//
//}
