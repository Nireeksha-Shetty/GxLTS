package com.lts.LeaveService.serviceImpl;

import java.time.LocalDateTime;
import java.util.Comparator;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.lts.LeaveService.LeaveServiceApplication;
import com.lts.LeaveService.common.utils.Constants;
import com.lts.LeaveService.domain.LeaveCategory;
import com.lts.LeaveService.domain.LeaveType;
import com.lts.LeaveService.domain.NegetiveLeaveConfig;
import com.lts.LeaveService.modal.LeaveCategoryVO;
import com.lts.LeaveService.modal.LeaveTypeVO;
import com.lts.LeaveService.modal.NegetiveLeaveConfigVO;
import com.lts.LeaveService.repository.LeaveCategoryRepository;
import com.lts.LeaveService.repository.LeaveTypeLimitsRepository;
import com.lts.LeaveService.repository.LeaveTypeRepository;
import com.lts.LeaveService.repository.NegetiveLeaveConfigRepository;
import com.lts.LeaveService.responseModal.RoleResponse;
import com.lts.LeaveService.responseModal.RoleVO;
import com.lts.LeaveService.service.LeaveService;
import com.lts.LeaveService.service.NegetiveLeaveConfigService;
import com.lts.LeaveService.utils.mapper.CommonMapper;
import com.lts.LeaveService.LeaveServiceApplication;
import org.slf4j.LoggerFactory;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class NegetiveLeaveConfigServiceImpl implements NegetiveLeaveConfigService {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	private final WebClient.Builder webClientBuilder;

	@Autowired
	public NegetiveLeaveConfigServiceImpl(WebClient.Builder webClientBuilder) {
		this.webClientBuilder = webClientBuilder;
	}

	@Autowired
	NegetiveLeaveConfigRepository negetiveLeaveConfigRepository;

	@Autowired
	LeaveTypeRepository leaveTypeRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<NegetiveLeaveConfigVO> createNegetiveLeaveConfig(NegetiveLeaveConfigVO negetiveLeaveConfigVO,
			String userName) {
		LOGGER.info("NegetiveLeaveConfigServiceImpl : createNegetiveLeaveConfig() Started");
		System.out.println(negetiveLeaveConfigVO.getFkLeaveId() + " " + negetiveLeaveConfigVO.getFkRoleId());
		return negetiveLeaveConfigRepository
				.findByFkLeaveIdAndFkRoleId(negetiveLeaveConfigVO.getFkLeaveId(), negetiveLeaveConfigVO.getFkRoleId())
				.hasElements().doOnNext(exists -> {
					System.out.println("kk" + exists);
				}).doOnError(error -> {
					error.printStackTrace();
				}).flatMap(exists -> {
					System.out.println("kk" + exists);
					if (exists) {
						negetiveLeaveConfigVO.setMessage("Negetive limit already allocated for this role");
						return Mono.just(negetiveLeaveConfigVO);
					} else {
						NegetiveLeaveConfig negetiveLeaveConfig = commonMapper
								.mapNegetiveLeaveConfigFromVO(negetiveLeaveConfigVO);
						negetiveLeaveConfig.setCreatedBy(userName);
						negetiveLeaveConfig.setCreationDate(LocalDateTime.now());
						negetiveLeaveConfig.setLastModifiedBy(userName);
						negetiveLeaveConfig.setLastModifiedDate(LocalDateTime.now());
						System.out.println(negetiveLeaveConfig);
						return negetiveLeaveConfigRepository.save(negetiveLeaveConfig).map(savedNegetiveLeaveConfig -> {
							negetiveLeaveConfigVO.setMessage("Leave limit allocated successfully");
							return negetiveLeaveConfigVO;
						});
					}
				});
	}

	@Override
	public Mono<NegetiveLeaveConfigVO> editNegetiveLeaveConfig(NegetiveLeaveConfigVO negetiveLeaveConfigVO,
			String userName) {
		return negetiveLeaveConfigRepository
				.findByFkLeaveIdAndFkRoleId(negetiveLeaveConfigVO.getFkLeaveId(), negetiveLeaveConfigVO.getFkRoleId())
				.filter(existing -> !existing.getId().equals(negetiveLeaveConfigVO.getId())).collectList()
				.flatMap(existingLimit -> {
					if (!existingLimit.isEmpty()) {
						negetiveLeaveConfigVO.setMessage("Leave limit already exists for this role");
						return Mono.just(negetiveLeaveConfigVO);
					} else {
						return negetiveLeaveConfigRepository.findById(negetiveLeaveConfigVO.getId())
								.flatMap(existingLimits -> {
									if (existingLimits == null) {
										negetiveLeaveConfigVO.setMessage("Leave limit does not exist");
										return Mono.just(negetiveLeaveConfigVO);
									} else {
										NegetiveLeaveConfig negetiveLeaveConfig = existingLimits;
										negetiveLeaveConfig
												.setNegativeAllowed(negetiveLeaveConfigVO.getNegativeAllowed());
										negetiveLeaveConfig.setLastModifiedBy(userName);
										negetiveLeaveConfig.setLastModifiedDate(LocalDateTime.now());

										return negetiveLeaveConfigRepository.save(negetiveLeaveConfig)
												.map(savedLeaveLimit -> {
													negetiveLeaveConfigVO
															.setMessage("Negetive leave limit updated successfully");
													return negetiveLeaveConfigVO;
												});
									}
								});
					}
				});
	}

	@Override
	public Flux<NegetiveLeaveConfigVO> getAllNegetiveLeaveConfig() {
		return negetiveLeaveConfigRepository.findAll().flatMap(leaveLimit -> {
			Mono<LeaveType> leaveTypeMono = leaveTypeRepository.findById(leaveLimit.getFkLeaveId());
			Mono<RoleVO> roleMono = webClientBuilder.build().get()
					.uri(Constants.USER_SERVICE_URL + "role/getRoleById/" + leaveLimit.getFkRoleId()).retrieve()
					.bodyToMono(RoleResponse.class).flatMap(response -> Mono.justOrEmpty(response.getData()));
			System.out.println("hii");
			return Mono.zip(leaveTypeMono, roleMono, (leaveType, role) -> {
				NegetiveLeaveConfigVO negetiveLeaveConfigVO = commonMapper.mapNegetiveLeaveConfigFromBO(leaveLimit);
				negetiveLeaveConfigVO.setLeaveType(leaveType.getLeaveType());
				negetiveLeaveConfigVO.setRole(role.getRoleName());
				return negetiveLeaveConfigVO;
			});
		}).sort(Comparator.comparing(NegetiveLeaveConfigVO::getId));
	}

	@Override
	public Mono<NegetiveLeaveConfigVO> getNegetiveLeaveLimit(Integer LeaveId, Integer RoleId) {
		System.out.println("ioioioio");
		return negetiveLeaveConfigRepository.findByFkLeaveIdAndFkRoleId(LeaveId, RoleId)
				.sort(Comparator.comparing(NegetiveLeaveConfig::getId)).single().doOnNext(a->System.out.println(a.getFkLeaveId())).flatMap(negetiveLeaveConfig -> {
					NegetiveLeaveConfigVO negetiveLeaveConfigVO = commonMapper
							.mapNegetiveLeaveConfigFromBO(negetiveLeaveConfig);
					return Mono.just(negetiveLeaveConfigVO);
				});
	}

}
