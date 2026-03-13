package com.lts.LeaveService.serviceImpl;

import java.time.LocalDateTime;
import java.util.Comparator;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.lts.LeaveService.LeaveServiceApplication;
import com.lts.LeaveService.common.utils.Constants;
import com.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.lts.LeaveService.entity.LeaveCategoryMaster;
import com.lts.LeaveService.entity.LeaveLimit;
import com.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.lts.LeaveService.repository.LeaveLimitRepository;
import com.lts.LeaveService.repository.LeaveSubCategoryMasterRepository;
import com.lts.LeaveService.responseModal.RoleResponse;
import com.lts.LeaveService.responseModal.RoleResponseList;
import com.lts.LeaveService.responseModal.RoleVO;
import com.lts.LeaveService.service.LeaveCategoryMasterService;
import com.lts.LeaveService.service.LeaveSubCategoryMasterService;
import com.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class LeaveSubCategoryMasterServiceImpl implements LeaveSubCategoryMasterService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	LeaveCategoryMasterRepository leaveCategoryMasterRepository;

	@Autowired
	LeaveSubCategoryMasterRepository leaveSubCategoryMasterRepository;

	@Autowired
	LeaveLimitRepository leaveLimitRepository;

	@Autowired
	CommonMapper commonMapper;

//	@Override
//	public Mono<LeaveTypeVO> createLeaveType(LeaveTypeVO leaveTypeVO, String userName) {
//		return leaveTypeRepository
//				.findByFkLeaveCategoryIdAndLeaveType(leaveTypeVO.getFkLeaveCategoryId(), leaveTypeVO.getLeaveType())
//				.hasElements().flatMap(exists -> {
//					if (exists) {
//						leaveTypeVO.setMessage("Leave type already exists");
//						return Mono.just(leaveTypeVO);
//					} else {
//						LeaveType leaveType = commonMapper.mapLeaveTypeFromVO(leaveTypeVO);
//						leaveType.setEnabled(true);
//						leaveType.setCreatedBy(userName);
//						leaveType.setCreationDate(LocalDateTime.now());
//						leaveType.setLastModifiedBy(userName);
//						leaveType.setLastModifiedDate(LocalDateTime.now());
//
//						return leaveTypeRepository.save(leaveType).flatMap(savedLeaveType -> {
//							if (savedLeaveType.getFkLeaveCategoryId() == 2) {
//								LeaveTypeLimits leaveTypeLimits = new LeaveTypeLimits();
//								leaveTypeLimits.setLeaveTypeId(savedLeaveType.getId());
//								leaveTypeLimits.setAllocation(0);
//								leaveTypeLimits.setEnabled(true);
//								leaveTypeLimits.setCreatedBy(userName);
//								leaveTypeLimits.setCreationDate(LocalDateTime.now());
//								leaveTypeLimits.setLastModifiedBy(userName);
//								leaveTypeLimits.setLastModifiedDate(LocalDateTime.now());
//								return leaveTypeLimitsRepository.save(leaveTypeLimits).map(savedLeaveTypeLimits -> {
//									leaveTypeVO.setMessage("Leave type created successfully");
//									return leaveTypeVO;
//								});
//							} else {
//								leaveTypeVO.setMessage("Leave type created successfully");
//								return Mono.just(leaveTypeVO);
//							}
//
//						});
//					}
//				});
//	}
	@Override
	public Mono<LeaveSubCategoryMasterVO> createLeaveSubCategory(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO,
			String empCode) {
		return leaveSubCategoryMasterRepository
			    .findByLeaveCategoryIdAndLeaveSubCategory(
			        leaveSubCategoryMasterVO.getLeaveCategoryId(),
			        leaveSubCategoryMasterVO.getLeaveSubCategory())
			    .hasElement()
			    .flatMap(exists -> {
			        if (exists) {
			            leaveSubCategoryMasterVO.setMessage("Leave sub category already exists");
			            return Mono.just(leaveSubCategoryMasterVO);
			        } else {
			            LeaveSubCategoryMaster leaveSubCategoryMaster =
			                commonMapper.mapLeaveSubCategoryMasterFromVO(leaveSubCategoryMasterVO);
			            leaveSubCategoryMaster.setEnabled(true);
			            leaveSubCategoryMaster.setCreatedBy(empCode);
			            leaveSubCategoryMaster.setCreatedDate(LocalDateTime.now());
			            leaveSubCategoryMaster.setLastModifiedBy(empCode);
			            leaveSubCategoryMaster.setLastModifiedDate(LocalDateTime.now());

			            return leaveSubCategoryMasterRepository.save(leaveSubCategoryMaster)
			                .flatMap(savedLeaveType -> {
			                    if (savedLeaveType.getLeaveCategoryId() == 2) {
			                        return webClientBuilder.build()
			                            .get()
			                            .uri(Constants.USER_SERVICE_URL + "role/get-all-roles")
			                            .retrieve()
			                            .bodyToMono(RoleResponseList.class)
			                            .flatMapMany(response -> Flux.fromIterable(response.getData()))
			                            .flatMap(roleMono -> {
			                            	System.out.println(roleMono.getId());
			                            	System.out.println(savedLeaveType.getId());
			                                LeaveLimit leaveLimit = new LeaveLimit();
			                                leaveLimit.setLeaveId(savedLeaveType.getId());
			                                leaveLimit.setRoleId(roleMono.getId());
			                                leaveLimit.setLimitAllowed(0);
			                                leaveLimit.setCreatedBy(empCode);
			                                leaveLimit.setCreatedDate(LocalDateTime.now());
			                                leaveLimit.setLastModifiedBy(empCode);
			                                leaveLimit.setLastModifiedDate(LocalDateTime.now());
			                                return leaveLimitRepository.save(leaveLimit)
			                                    .then(Mono.just(roleMono)); 
			                            })
			                            .collectList()
			                            .map(roleMonos -> {
			                                leaveSubCategoryMasterVO.setMessage("Leave sub category created successfully");
			                                return leaveSubCategoryMasterVO;
			                            });
			                    } else {
			                        leaveSubCategoryMasterVO.setMessage("Leave sub category created successfully");
			                        return Mono.just(leaveSubCategoryMasterVO);
			                    }
			                });
			        }
			    })
			    .doOnTerminate(() -> {
			        LOGGER.info("LeaveSubCategoryMasterServiceImpl: createLeaveSubCategory() Completed");
			    });

	}

	@Override
	public Mono<LeaveSubCategoryMasterVO> editLeaveSubCategory(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO,
			String empCode) {
		LOGGER.info("LeaveSubCategoryMasterServiceImpl: editLeaveSubCategory() Started");

		return leaveSubCategoryMasterRepository.findById(leaveSubCategoryMasterVO.getId()).flatMap(existingCategory -> {
			if (existingCategory == null) {
				leaveSubCategoryMasterVO.setMessage("Leave category does not exist");
				return Mono.just(leaveSubCategoryMasterVO);
			} else {
				return leaveSubCategoryMasterRepository
						.findByLeaveCategoryIdAndLeaveSubCategory(leaveSubCategoryMasterVO.getLeaveCategoryId(),
								leaveSubCategoryMasterVO.getLeaveSubCategory())
						.filter(existing -> !existing.getId().equals(leaveSubCategoryMasterVO.getId())).hasElement()
						.flatMap(exists -> {
							if (exists) {
								leaveSubCategoryMasterVO.setMessage(
										"Leave category with the same category and subcategory already exists");
								return Mono.just(leaveSubCategoryMasterVO);
							} else {
								LeaveSubCategoryMaster leaveSubCategoryMaster = existingCategory;
								leaveSubCategoryMaster
										.setLeaveSubCategory(leaveSubCategoryMasterVO.getLeaveSubCategory());
								leaveSubCategoryMaster
										.setLeaveDescription(leaveSubCategoryMasterVO.getLeaveDescription());
								leaveSubCategoryMaster
								.setRemarks(leaveSubCategoryMasterVO.getRemarks());
								leaveSubCategoryMaster.setLastModifiedBy(empCode);
								leaveSubCategoryMaster.setLastModifiedDate(LocalDateTime.now());

								return leaveSubCategoryMasterRepository.save(leaveSubCategoryMaster)
										.map(savedLeaveCategory -> {
											leaveSubCategoryMasterVO.setMessage("Leave category updated successfully");
											return leaveSubCategoryMasterVO;
										});
							}
						});
			}
		}).switchIfEmpty(Mono.defer(() -> {
			leaveSubCategoryMasterVO.setMessage("Leave category does not exist");
			return Mono.just(leaveSubCategoryMasterVO);
		})).doOnTerminate(() -> {
			LOGGER.info("LeaveSubCategoryMasterServiceImpl: editLeaveSubCategory() Completed");
		});
	}

	@Override
	public Mono<LeaveSubCategoryMasterVO> deleteLeaveSubCategory(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO,
			String empCode) {
		LOGGER.info("LeaveSubCategoryMasterServiceImpl: deleteLeaveSubCategory() Started");

		return leaveSubCategoryMasterRepository.findById(leaveSubCategoryMasterVO.getId()).flatMap(existingType -> {
			if (existingType == null) {
				leaveSubCategoryMasterVO.setMessage("Leave type does not exist");
				return Mono.just(leaveSubCategoryMasterVO);
			} else {
				LeaveSubCategoryMaster leaveSubCategoryMaster = existingType;
				leaveSubCategoryMaster.setEnabled(false);
				leaveSubCategoryMaster.setLastModifiedBy(empCode);
				leaveSubCategoryMaster.setLastModifiedDate(LocalDateTime.now());

				return leaveSubCategoryMasterRepository.save(leaveSubCategoryMaster).map(savedLeaveType -> {
					leaveSubCategoryMasterVO.setMessage("Leave type disabled successfully");
					return leaveSubCategoryMasterVO;
				});
			}
		}).switchIfEmpty(Mono.defer(() -> {
			leaveSubCategoryMasterVO.setMessage("Leave type does not exist");
			return Mono.just(leaveSubCategoryMasterVO);
		})).doOnTerminate(() -> {
			LOGGER.info("LeaveSubCategoryMasterServiceImpl: deleteLeaveSubCategory() Completed");
		});
	}

	@Override
	public Flux<LeaveSubCategoryMasterVO> getAllLeaveSubCategory() {
		LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategory() Started");

		return leaveSubCategoryMasterRepository.findAll().filter(leaveCategory -> leaveCategory.isEnabled())
				.sort(Comparator.comparing(LeaveSubCategoryMaster::getId)).flatMap(leaveCategory -> {
					LeaveSubCategoryMasterVO leaveClassificationMasterVO = commonMapper
							.mapLeaveSubCategoryMasterFromBO(leaveCategory);
					return Mono.just(leaveClassificationMasterVO);
				}).doOnTerminate(() -> {
					LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategory() Completed");
				});
	}

	@Override
	public Flux<LeaveSubCategoryMasterVO> getAllLeaveSubCategoryByCategory(Integer leaveCategory) {
	    LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategoryByCategoryName() Started");

	    return leaveSubCategoryMasterRepository
	            .findByLeaveCategoryId(leaveCategory)
	            .filter(LeaveSubCategoryMaster::isEnabled)
	            .sort(Comparator.comparing(LeaveSubCategoryMaster::getId))
	            .flatMap(leave -> {
	                LeaveSubCategoryMasterVO leaveSubCategoryMasterVO = commonMapper.mapLeaveSubCategoryMasterFromBO(leave);
	                return Mono.just(leaveSubCategoryMasterVO);
	            })
	            .doFinally(signalType -> {
	                LOGGER.info("LeaveSubCategoryMasterServiceImpl: getAllLeaveSubCategoryByCategoryName() Completed");
	            });
	}


}
