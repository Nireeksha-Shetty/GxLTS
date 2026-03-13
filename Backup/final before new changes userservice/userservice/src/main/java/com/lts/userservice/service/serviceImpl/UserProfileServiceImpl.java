package com.lts.userservice.service.serviceImpl;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.Month;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import com.lts.userservice.UserServiceApplication;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.slf4j.LoggerFactory;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import com.lts.userservice.common.utils.Constants;
import com.lts.userservice.domain.ApprovingAuthorities;
import com.lts.userservice.domain.LeaveBalance;
import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SwipeInDetails;
import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.domain.UserRole;
import com.lts.userservice.modal.LeaveBalanceVO;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.ShiftTimeVO;
import com.lts.userservice.modal.UserProfileVO;
import com.lts.userservice.repository.ApprovingAuthoritiesRepository;
import com.lts.userservice.repository.LeaveBalanceRepository;
import com.lts.userservice.repository.RoleRepository;
import com.lts.userservice.repository.ShiftTimeRepository;
import com.lts.userservice.repository.SwipeInDetailsRepository;
import com.lts.userservice.repository.UserProfileRepository;
import com.lts.userservice.repository.UserRoleRepository;
import com.lts.userservice.responseModal.LeaveTypeMonoResponse;
import com.lts.userservice.responseModal.LeaveTypeResponse;
import com.lts.userservice.responseModal.LeaveTypeVO;
import com.lts.userservice.responseModal.NegetiveLeaveLimitResponse;
import com.lts.userservice.responseModal.NegetiveLeaveLimitVO;
import com.lts.userservice.service.UserProfileService;
import com.lts.userservice.service.swipeInDetailsService;
import com.lts.userservice.utils.mapper.CommonMapper;

import io.netty.util.concurrent.ScheduledFuture;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.util.function.Tuple2;

@Service
public class UserProfileServiceImpl implements UserProfileService {

	private final WebClient.Builder webClientBuilder;

	@Autowired
	public UserProfileServiceImpl(WebClient.Builder webClientBuilder) {
		this.webClientBuilder = webClientBuilder;
	}

	private volatile boolean shouldStop = false;

	private ScheduledFuture<?> scheduledTask;

	@Autowired
	UserProfileRepository userProfileRepository;

	@Autowired
	RoleRepository roleRepository;

	@Autowired
	UserRoleRepository userRoleRepository;

	@Autowired
	ApprovingAuthoritiesRepository approvingAuthoritiesRepository;

	@Autowired
	swipeInDetailsService swipeInDetailsService;

	@Autowired
	LeaveBalanceRepository leaveBalanceRepository;

	@Autowired
	SwipeInDetailsRepository swipeInDetailsRepository;

	@Autowired
	ShiftTimeRepository shiftTimeRepository;

	@Autowired
	CommonMapper commonMapper;

//	static final Logger log = LogManager.getLogger(UserProfileServiceImpl.class);
	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

	public Mono<UserProfileVO> getUserProfileByUserName(String userName) {
	    LOGGER.info("UserProfileServiceImpl : getUserProfileByUserName() Started");
	    return userProfileRepository.findByUsername(userName)
	        .flatMap(user -> {
	            Flux<UserRole> userRole = userRoleRepository.findByFkUserId(user.getId());
	            Flux<Role> roles = userRole.flatMap(userRoles -> roleRepository.findById(userRoles.getFkRoleId()));
	            return roles.collectList().map(roleList -> {
	                user.setUserRole(Flux.fromIterable(roleList));
	                UserProfileVO userProfileVO = commonMapper.mapToUserProfileVO(user);
	                return userProfileVO;
	            });
	        })
	        .switchIfEmpty(Mono.defer(() -> {
	            UserProfileVO userProfileVO = new UserProfileVO();
	            userProfileVO.setMessage("Doesn't exist");
	            return Mono.just(userProfileVO);
	        }));
	}
	
	@Override
	public Flux<UserProfileVO> getApprovingManagerByUserName(String userName) {
		LOGGER.info("UserProfileServiceImpl : getApprovingManagerByUserName() Started");

		return userProfileRepository.findByUsername(userName).flatMapMany(user -> {
			return approvingAuthoritiesRepository.findByUserId(user.getId()).flatMap(approvingAuthority -> {
				return userProfileRepository.findById(approvingAuthority.getManagerId())
						.map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
			});
		});
	}

	@Override
	public Flux<UserProfileVO> getApprovingDepartmentHeadByUserName(String userName) {
		LOGGER.info("UserProfileServiceImpl : getApprovingDepartmentHeadByUserName() Started");

		return userProfileRepository.findByUsername(userName).flatMapMany(user -> {
			return approvingAuthoritiesRepository.findByUserId(user.getId()).flatMap(approvingAuthority -> {
				return userProfileRepository.findById(approvingAuthority.getDepartmentHeadId())
						.map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
			});
		});
	}

	@Override
	public Flux<UserProfileVO> getEmployeesUnderManagerByUserName(String userName) {
		LOGGER.info("UserProfileServiceImpl : getEmployeesUnderManagerByUserName() Started");

		return userProfileRepository.findByUsername(userName).flatMapMany(user -> {
			return approvingAuthoritiesRepository.findByManagerId(user.getId()).flatMap(approvingAuthority -> {
				return userProfileRepository.findById(approvingAuthority.getUserId())
						.map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
			});
		});
	}

	@Override
	public Mono<UserProfileVO> getUserProfileByEmpCode(String empCode) {
		LOGGER.info("UserProfileServiceImpl : getUserProfileByEmpCode() Started");

		return userProfileRepository.findByEmpCode(empCode)
				.flatMap(user -> Mono.just(commonMapper.mapToUserProfileVO(user)));
	}

	@Override
	public Mono<UserProfileVO> getUserProfileByUserId(Integer userId) {
		LOGGER.info("UserProfileServiceImpl : getUserProfileByUserId() Started");

		return userProfileRepository.findById(userId).flatMap(user -> Mono.just(commonMapper.mapToUserProfileVO(user)));
	}


	@Scheduled(cron = "0 0 0 * * ?")
	public Mono<Void> updateEmployeeLeaveBalance() {
		Flux<UserProfile> users = userProfileRepository.findAll();
		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
				.uri(Constants.LEAVE_SERVICE_URL + "leave/getSpecificLeaveType").retrieve()
				.bodyToFlux(LeaveTypeResponse.class)
				.flatMap(leaveTypeResponse -> Flux.fromIterable(leaveTypeResponse.getData()));

		return users.flatMapSequential(user -> {
			return leaveTypes.flatMapSequential(leaveType -> {
				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
							if (leaveBalance.getId() == null) {
								LeaveBalance newLeaveBalance = new LeaveBalance();
								newLeaveBalance.setUserId(user.getId());
								newLeaveBalance.setLeaveTypeId(leaveType.getId());
								newLeaveBalance.setBalance(0);
								newLeaveBalance.setLeaveAllocated(0);
								return leaveBalanceRepository.save(newLeaveBalance)
										.then(updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId()));
							} else {
								return updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId());
							}
						});
			});
		}).then();
	}

	public Mono<Void> updateLeaveBalanceBasedOnType(Integer userId, Integer leaveTypeId) {
		switch (leaveTypeId) {
		case 1:
			return updateEarnedLeaveBalance(userId, leaveTypeId);
		case 2:
			return updateMLBalance(userId, leaveTypeId);
		case 3:
			return updateCLBalance(userId, leaveTypeId);
		default:
			return Mono.empty();
		}

	}


	public Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
		
		LocalDate currentDate = LocalDate.now();
//		LocalDate currentDate = LocalDate.of(2023, 10, 31);
		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
//		System.out.println(currentDate+" "+ endOfMonth);
		if (currentDate.equals(endOfMonth)) {
			System.out.println("entered");
			return userProfileRepository.findById(userId).flatMap(user -> {
				LocalDate joiningDate = user.getJoiningDate();
				long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), currentDate.withDayOfMonth(1));
				AtomicInteger balance = new AtomicInteger(0);
				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
					int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
					return swipeInDetailsService
							.getSwipeInDetailsForUserMonth(userId, currentDate.withDayOfMonth(1), endOfMonth)
							.collectList().map(swipeInDetails -> {
								long daysPresent = swipeInDetails.stream().filter(
										details -> isTotalInTimeHoursGreaterThanOrEqual(details.getTotalInTimeHours(),
												4))
										.count();
								if (daysPresent >= 15) {
									balance.incrementAndGet();
								}
								int updatedBalance = currentBalance + balance.get();
								leaveBalance.setBalance(updatedBalance);
								return leaveBalance;
							});
				}).flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance)).then();
			});
		} else {
			return Mono.empty();
		}
	}

	private boolean isTotalInTimeHoursGreaterThanOrEqual(LocalTime totalInTime, int thresholdHours) {
		int totalMinutes = totalInTime.getHour() * 60 + totalInTime.getMinute();
		return totalMinutes >= thresholdHours * 60;
	}


	
	public Mono<Void> updateCLBalance(Integer userId, Integer leaveTypeId) {
	    LocalDate currentDate = LocalDate.now();
//		LocalDate currentDate = LocalDate.of(2024, 01, 01);
	    return userProfileRepository.findById(userId).flatMap(user -> {
	        LocalDate joiningDate = user.getJoiningDate();
	        int currentYear = currentDate.getYear();
	        LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
	        long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear) + 1;
	        
	        return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
	            int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
	            int leaveAllocated = Optional.ofNullable(leaveBalance.getLeaveAllocated()).orElse(0);
				int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
	            
//	            if (currentBalance == 0 && leaveAllocated == 0) {
//	                if (joiningDate.getYear() == currentYear) {
//	                    if (months % 2 == 0) {
//	                        balance = (int) (months / 2);
//	                    } else {
//	                        balance = (int) (months / 2) + 1;
//	                    }
//	                } else {
//	                    balance = 6;
//	                }
//	            }
//	            else {
	            	if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
						balance = 6;
					}
//	            }
	            
	            leaveBalance.setBalance(balance);
	            return leaveBalanceRepository.save(leaveBalance);
	        });
	    }).then();
	}
	
	public Mono<Void> updateMLBalance(Integer userId, Integer leaveTypeId) {
	    LocalDate currentDate = LocalDate.now();
	    return userProfileRepository.findById(userId).flatMap(user -> {
	        LocalDate joiningDate = user.getJoiningDate();
	        int currentYear = currentDate.getYear();
	        LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
	        long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear) + 1;
	      
	        return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
	            int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
	            int leaveAllocated = Optional.ofNullable(leaveBalance.getLeaveAllocated()).orElse(0);
				int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
	            
//	            if (currentBalance == 0 && leaveAllocated == 0) {
//	                if (joiningDate.getYear() == currentYear) {
//	                    if (months % 2 == 0) {
//	                        balance = (int) (months / 2);
//	                    } else {
//	                        balance = (int) (months / 2) + 1;
//	                    }
//	                } else {
//	                    balance = 6;
//	                }
//	            }
//	            else {
	            	if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
						balance = 6;
					}
//	            }
	            
	            leaveBalance.setBalance(balance);
	            return leaveBalanceRepository.save(leaveBalance);
	        });
	    }).then();
	}


	@Override
	public Mono<Void> DeductEmployeeLeaveAllocated(Integer userId, Integer leaveTypeId, Integer noOfDays) {
		LOGGER.info("UserProfileServiceImpl : DeductEmployeeLeaveAllocated() Started");

		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
			Integer leaveAllocated = leaveBalance.getLeaveAllocated();
			int newLeaveAllocated = leaveAllocated - noOfDays;
			leaveBalance.setLeaveAllocated(newLeaveAllocated);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

	@Override
	public Mono<Void> AddEmployeeLeaveAllocated(Integer userId, Integer leaveTypeId, Integer noOfDays) {
		LOGGER.info("UserProfileServiceImpl : AddEmployeeLeaveAllocated() Started");
		
		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
			Integer leaveAllocated = leaveBalance.getLeaveAllocated();
			if (leaveAllocated == null) {
				leaveBalance.setLeaveAllocated(noOfDays);
			} else {
				int newLeaveAllocated = leaveAllocated + noOfDays;
				leaveBalance.setLeaveAllocated(newLeaveAllocated);
			}

			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

	@Override
	public Mono<Void> AddEmployeeLeaveBalance(Integer userId, Integer leaveTypeId, Integer noOfDays) {
		LOGGER.info("UserProfileServiceImpl : AddEmployeeLeaveBalance() Started");

		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
			int balance = leaveBalance.getBalance();
			int newBalance = balance + noOfDays;
			leaveBalance.setBalance(newBalance);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

//	@Override
//	public Mono<Void> DeductEmployeeLeaveBalance(Integer userId, Integer leaveTypeId, Integer noOfDays) {
//		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//			int balance = leaveBalance.getBalance();
//			int newBalance = balance - noOfDays;
//			leaveBalance.setBalance(newBalance);
//			return leaveBalanceRepository.save(leaveBalance).then();
//		});
//	}
	
	@Override
	public Mono<String> DeductEmployeeLeaveBalance(Integer userId, Integer leaveTypeId, Integer noOfDays) {
		LOGGER.info("UserProfileServiceImpl : DeductEmployeeLeaveBalance() Started");
		System.out.println("enenen");
	    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
	        int balance = leaveBalance.getBalance();
	        int newBalance = balance - noOfDays;
	        System.out.println(balance+" "+noOfDays);
	        System.out.println(newBalance);
	        if (newBalance < 0) {
	        	return Mono.just("Insufficient leave balance to apply this leave");
	        } else {
	            leaveBalance.setBalance(newBalance);
	            leaveBalance.setRemarks("Normal allocation");
	            return leaveBalanceRepository.save(leaveBalance)
	                .then(Mono.just("Leave balance updated successfully"));
	        }
	    });
	}
	
	@Override
	public Mono<String> DeductEmployeeNegetiveLeaveBalance(Integer userId, Integer leaveTypeId, Integer roleId, Integer noOfDays) {
	    LOGGER.info("UserProfileServiceImpl : DeductEmployeeNegetiveLeaveBalance() Started");
	    System.out.println("sasa");
	    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
	        int balance = leaveBalance.getBalance();
	        int newBalance = balance - noOfDays;
	        System.out.println(balance+" "+noOfDays);
	        if (newBalance < 0) {
	        	System.out.println(newBalance);
	            Mono<NegetiveLeaveLimitVO> negetiveLimitResponse = getNegetiveLeaveLmitByLeaveIdAndRoleId(leaveTypeId, roleId);
	            return negetiveLimitResponse.flatMap(negetiveLimit -> {
	                if (negetiveLimit.getNegativeAllowed() < Math.abs(newBalance)) {
	                	System.out.println("YIY");
	                    return Mono.just("Insufficient negetive leave balance to apply this leave");
	                } else {
	                	System.out.println("eee");
	                    leaveBalance.setBalance(newBalance);
	                    leaveBalance.setRemarks("Negetive allocation");
	                    return leaveBalanceRepository.save(leaveBalance)
	                        .then(Mono.just("Leave balance updated successfully"));
	                }
	            });
	        } else {
	            leaveBalance.setBalance(newBalance);
	            leaveBalance.setRemarks("Negetive allocation");
	            return leaveBalanceRepository.save(leaveBalance)
	                .then(Mono.just("Leave balance updated successfully"));
	        }
	    });
	}

	
	private Mono<NegetiveLeaveLimitVO> getNegetiveLeaveLmitByLeaveIdAndRoleId(Integer leaveId, Integer roleId) {
		System.out.println(leaveId+"j"+roleId);
	    return webClientBuilder.build()
	            .get()
	            .uri(Constants.LEAVE_SERVICE_URL + "negetive-leave-config/getNegetiveLeaveConfig/3/5")
	            .retrieve()
	            .bodyToMono(NegetiveLeaveLimitResponse.class)
	            .doOnNext(a-> a.getData().getId())
	            .flatMap(response -> {
	                if (response != null && response.getData() != null) {
	                    return Mono.just(response.getData());
	                } else {
	                    return Mono.empty();
	                }
	            });
	}

	@Override
	public Flux<UserProfileVO> getAllUsers() {
		LOGGER.info("UserProfileServiceImpl : getAllUsers() Started");

		return userProfileRepository.findAll().flatMap(users -> {
			UserProfileVO userVO = commonMapper.mapToUserProfileVO(users);
			return shiftTimeRepository.findById(users.getShiftTimeId()).map(shiftTime -> {
				ShiftTimeVO shiftTimeVO = commonMapper.mapToShiftTimeVO(shiftTime);
				userVO.setShiftTimeVo(shiftTimeVO);
				return userVO;
			}).defaultIfEmpty(userVO);
		});
	}

	@Override
	public Flux<UserProfileVO> getAllManagers() {
		LOGGER.info("UserProfileServiceImpl : getAllManagers() Started");

		return userProfileRepository.findUsersWithManagers().flatMap(users -> {
			UserProfileVO userVO = commonMapper.mapToUserProfileVO(users);
			return Flux.just(userVO);
		});
	}

	@Override
	public Flux<LeaveBalanceVO> getLeaveBalanceByUsername(String userName) {
		LOGGER.info("UserProfileServiceImpl : getLeaveBalanceByUsername() Started");

		return userProfileRepository.findByUsername(userName).flatMapMany(user -> {
			return leaveBalanceRepository.findByUserId(user.getId()).flatMap(leavebalance -> {
				return webClientBuilder.build().get()
						.uri(Constants.LEAVE_SERVICE_URL + "leave/getLeaveTypeById/" + leavebalance.getLeaveTypeId())
						.retrieve().bodyToMono(LeaveTypeMonoResponse.class).flatMap(leaveTypeResponse -> {
							if (leaveTypeResponse != null && leaveTypeResponse.getData() != null) {
								String LeaveType = leaveTypeResponse.getData().getLeaveType();
								leavebalance.setLeaveType(LeaveType);
								return Mono.just(commonMapper.mapLeaveBalanceFromBO(leavebalance));
							} else {
								return Mono.empty();
							}
						});
			});
		}).sort(Comparator.comparing(LeaveBalanceVO::getId));

	}

	@Override
	public Mono<LeaveBalanceVO> getLeaveBalanceByUserIdAndLeaveTypeId(Integer userId, Integer LeaveTypeId) {
		LOGGER.info("UserProfileServiceImpl : getLeaveBalanceByUserIdAndLeaveTypeId() Started");

		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, LeaveTypeId)
				.map(leaveBalance -> commonMapper.mapLeaveBalanceFromBO(leaveBalance));
	}

}