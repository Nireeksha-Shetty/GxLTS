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

	static final Logger log = LogManager.getLogger(UserProfileServiceImpl.class);

	public Mono<UserProfileVO> getUserProfileByUserName(String userName) {
		return userProfileRepository.findByUsername(userName).flatMap(user -> {
			Flux<UserRole> userRole = userRoleRepository.findByFkUserId(user.getId());
			Flux<Role> roles = userRole.flatMap(userRoles -> roleRepository.findById(userRoles.getFkRoleId()));
			return roles.collectList().map(roleList -> {
				user.setUserRole(Flux.fromIterable(roleList));
				UserProfileVO userProfileVO = commonMapper.mapToUserProfileVO(user);
				return userProfileVO;
			});
		});
	}

	@Override
	public Flux<UserProfileVO> getApprovingManagerByUserName(String userName) {
		return userProfileRepository.findByUsername(userName).flatMapMany(user -> {
			return approvingAuthoritiesRepository.findByUserId(user.getId()).flatMap(approvingAuthority -> {
				return userProfileRepository.findById(approvingAuthority.getManagerId())
						.map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
			});
		});
	}

	@Override
	public Flux<UserProfileVO> getApprovingDepartmentHeadByUserName(String userName) {
		return userProfileRepository.findByUsername(userName).flatMapMany(user -> {
			return approvingAuthoritiesRepository.findByUserId(user.getId()).flatMap(approvingAuthority -> {
				return userProfileRepository.findById(approvingAuthority.getDepartmentHeadId())
						.map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
			});
		});
	}

	@Override
	public Flux<UserProfileVO> getEmployeesUnderManagerByUserName(String userName) {
		return userProfileRepository.findByUsername(userName).flatMapMany(user -> {
			return approvingAuthoritiesRepository.findByManagerId(user.getId()).flatMap(approvingAuthority -> {
				return userProfileRepository.findById(approvingAuthority.getUserId())
						.map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
			});
		});
	}

	@Override
	public Mono<UserProfileVO> getUserProfileByEmpCode(String empCode) {
		return userProfileRepository.findByEmpCode(empCode)
				.flatMap(user -> Mono.just(commonMapper.mapToUserProfileVO(user)));
	}

	@Override
	public Mono<UserProfileVO> getUserProfileByUserId(Integer userId) {
		return userProfileRepository.findById(userId).flatMap(user -> Mono.just(commonMapper.mapToUserProfileVO(user)));
	}

//	@Scheduled(fixedRate = 10000)
	public void updateEmployeeLeaveBalancePeriodically() {
		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
			return updateEmployeeLeaveBalance();
		}).subscribe();
	}

//	public Mono<Void> updateEmployeeLeaveBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//			    .uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType")
//			    .retrieve()
//			    .bodyToFlux(LeaveTypeResponse.class)
//			    .flatMap(leaveTypeResponse -> Flux.fromIterable(leaveTypeResponse.getData()));
//
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return Mono.just(leaveType.getId()).doOnNext(id -> System.out.println("leaveType.getId() = " + id))
//						.then(updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId()))
//						.switchIfEmpty(Mono.defer(() -> {
//							LeaveBalance newLeaveBalance = new LeaveBalance();
//							newLeaveBalance.setUserId(user.getId());
//							newLeaveBalance.setLeaveTypeId(leaveType.getId());
//							newLeaveBalance.setBalance(0);
//							newLeaveBalance.setLeaveAllocated(0);
//							return leaveBalanceRepository.save(newLeaveBalance)
//									.then(updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId()));
//						}));
//			});
//		}).then();
//	}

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

//	public Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
//		LocalDate currentDate = LocalDate.now();
//		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
//		if (currentDate.equals(endOfMonth)) {
//			return userProfileRepository.findById(userId).flatMap(user -> {
//				LocalDate joiningDate = user.getJoiningDate();
//				long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), currentDate.withDayOfMonth(1));
//				AtomicInteger balance = new AtomicInteger(0);
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//					int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//					return swipeInDetailsService
//							.getSwipeInDetailsForUserMonth(userId, currentDate.withDayOfMonth(1), endOfMonth)
//							.collectList().map(swipeInDetails -> {
//								long daysPresent = swipeInDetails.stream().filter(
//										details -> isTotalInTimeHoursGreaterThanOrEqual(details.getTotalInTimeHours(),
//												4))
//										.count();
//								if (daysPresent >= 15) {
//									balance.incrementAndGet();
//								}
//								int updatedBalance = currentBalance + balance.get();
//								leaveBalance.setBalance(updatedBalance);
//								return leaveBalance;
//							});
//				}).flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance)).then();
//			});
//		} else {
//			return Mono.empty();
//		}
//	}

//	public Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
//		LocalDate currentDate = LocalDate.now();
//		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
//
//		return userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//
//			if (!joiningDate.withDayOfMonth(1).equals(currentDate.withDayOfMonth(1))) {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//					int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//					int leaveAllocated = Optional.ofNullable(leaveBalance.getLeaveAllocated()).orElse(0);
//
//					if (currentBalance == 0 && leaveAllocated == 0) {
//						AtomicInteger balance = new AtomicInteger(0);
//
//						long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1),
//								currentDate.withDayOfMonth(1));
//
//						return Flux.range(0, (int) months).flatMap(i -> {
//							return swipeInDetailsService.getSwipeInDetailsForUserMonth(userId,
//									currentDate.withDayOfMonth(1).minusMonths(i), endOfMonth.minusMonths(i))
//									.collectList().map(swipeInDetails -> {
//										long daysPresent = swipeInDetails.stream()
//												.filter(details -> isTotalInTimeHoursGreaterThanOrEqual(
//														details.getTotalInTimeHours(), 4))
//												.count();
//										if (daysPresent >= 15) {
//											balance.incrementAndGet();
//										}
//										int updatedBalance = currentBalance + balance.get();
//										leaveBalance.setBalance(updatedBalance);
//										return leaveBalance;
//									});
//						}).flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance)).then();
//					} else {
//						
//						LocalDate currentDate = LocalDate.now();
//						LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
//						if (currentDate.equals(endOfMonth)) {
//							return userProfileRepository.findById(userId).flatMap(user -> {
//								LocalDate joiningDate = user.getJoiningDate();
////								long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), currentDate.withDayOfMonth(1));
//								AtomicInteger balance = new AtomicInteger(0);
//								return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//									int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//									return swipeInDetailsService
//											.getSwipeInDetailsForUserMonth(userId, currentDate.withDayOfMonth(1), endOfMonth)
//											.collectList().map(swipeInDetails -> {
//												long daysPresent = swipeInDetails.stream().filter(
//														details -> isTotalInTimeHoursGreaterThanOrEqual(details.getTotalInTimeHours(),
//																4))
//														.count();
//												if (daysPresent >= 15) {
//													balance.incrementAndGet();
//												}
//												int updatedBalance = currentBalance + balance.get();
//												leaveBalance.setBalance(updatedBalance);
//												return leaveBalance;
//											});
//								}).flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance)).then();
//							});
//						
//					}
//				});
//			} else {
//				return Mono.empty();
//			}
//		});
//	}

//	public Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
//	    LocalDate currentDate = LocalDate.now();
//	    LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
//
//	    return userProfileRepository.findById(userId)
//	        .flatMap(user -> {
//	            LocalDate joiningDate = user.getJoiningDate();
//
//	            if (!joiningDate.withDayOfMonth(1).equals(currentDate.withDayOfMonth(1))) {
//	                return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
//	                    .flatMap(leaveBalance -> {
//	                        int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//	                        int leaveAllocated = Optional.ofNullable(leaveBalance.getLeaveAllocated()).orElse(0);
//
//	                        if (currentBalance == 0 && leaveAllocated == 0) {
//	                            AtomicInteger balance = new AtomicInteger(0);
//
//	                            long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1),
//	                                currentDate.withDayOfMonth(1));
//
//	                            return Flux.range(0, (int) months)
//	                                .flatMap(i -> swipeInDetailsService.getSwipeInDetailsForUserMonth(userId,
//	                                        currentDate.withDayOfMonth(1).minusMonths(i), endOfMonth.minusMonths(i))
//	                                        .collectList()
//	                                        .map(swipeInDetails -> {
//	                                            long daysPresent = swipeInDetails.stream()
//	                                                .filter(details -> isTotalInTimeHoursGreaterThanOrEqual(
//	                                                    details.getTotalInTimeHours(), 4))
//	                                                .count();
//	                                            if (daysPresent >= 15) {
//	                                                balance.incrementAndGet();
//	                                            }
//	                                            int updatedBalance = currentBalance + balance.get();
//	                                            leaveBalance.setBalance(updatedBalance);
//	                                            return leaveBalance;
//	                                        })
//	                                )
//	                                .flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance))
//	                                .then();
//	                        } else {
//	                            return Mono.empty();
//	                        }
//	                    });
//	            } else if (currentDate.equals(endOfMonth)) {
//	                return userProfileRepository.findById(userId)
//	                    .flatMap(user1 -> {
//	                        LocalDate joiningDate1 = user1.getJoiningDate();
//	                        AtomicInteger balance = new AtomicInteger(0);
//	                        return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
//	                            .flatMap(leaveBalance -> {
//	                                int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//	                                return swipeInDetailsService
//	                                    .getSwipeInDetailsForUserMonth(userId, currentDate.withDayOfMonth(1), endOfMonth)
//	                                    .collectList()
//	                                    .map(swipeInDetails -> {
//	                                        long daysPresent = swipeInDetails.stream()
//	                                            .filter(details -> isTotalInTimeHoursGreaterThanOrEqual(details.getTotalInTimeHours(), 4))
//	                                            .count();
//	                                        if (daysPresent >= 15) {
//	                                            balance.incrementAndGet();
//	                                        }
//	                                        int updatedBalance = currentBalance + balance.get();
//	                                        leaveBalance.setBalance(updatedBalance);
//	                                        return leaveBalance;
//	                                    });
//	                            })
//	                            .flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance))
//	                            .then();
//	                    });
//	            } else {
//	                return Mono.empty();
//	            }
//	        });
//	}

	public Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();
		System.out.println(currentDate);
		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());

		return userProfileRepository.findById(userId).flatMap(user -> {
			LocalDate joiningDate = user.getJoiningDate();

			return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
				int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
				int leaveAllocated = Optional.ofNullable(leaveBalance.getLeaveAllocated()).orElse(0);

				if (currentBalance == 0 && leaveAllocated == 0) {
					AtomicInteger balance = new AtomicInteger(0);

					if (!joiningDate.withDayOfMonth(1).equals(currentDate.withDayOfMonth(1))) {
						long months;
						final int range;
						months = (int) ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1),
								currentDate.withDayOfMonth(1).plusMonths(1));
						System.out.println("ooo" + currentDate.lengthOfMonth());
						if (currentDate.getDayOfMonth() == currentDate.lengthOfMonth()) {
							range = 0;
						} else {
							range = 1;
						}
						System.out.println("Month" + user.getId() + months);
						return Flux.range(range, (int) months)
								.flatMap(i -> swipeInDetailsService
										.getSwipeInDetailsForUserMonth(userId,
												currentDate.withDayOfMonth(1).minusMonths(i), endOfMonth.minusMonths(i))
										.collectList().map(swipeInDetails -> {
											System.out.println("iiiii" + i);
											long daysPresent = swipeInDetails.stream()
													.filter(details -> isTotalInTimeHoursGreaterThanOrEqual(
															details.getTotalInTimeHours(), 4))
													.count();
											if (daysPresent >= 15) {
												balance.incrementAndGet();
											}
											int updatedBalance = currentBalance + balance.get();
											leaveBalance.setBalance(updatedBalance);
											return leaveBalance;
										}))
								.flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance))
								.then();
					} else {
						return updateEarnedLeave1(userId, leaveTypeId);
					}
				} else {
					return updateEarnedLeave1(userId, leaveTypeId);
				}
			});
		});
	}

	public Mono<Void> updateEarnedLeave1(Integer userId, Integer leaveTypeId) {
		System.out.println("Entered");
		LocalDate currentDate = LocalDate.now();
//		LocalDate currentDate = LocalDate.of(2023, 10, 31);
		LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
		if (currentDate.equals(endOfMonth)) {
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

//	public Mono<Void> updateCLMLBalance(Integer userId, Integer leaveTypeId) {
//		LocalDate currentDate = LocalDate.now();
//		return userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			int currentYear = currentDate.getYear();
//			LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
//			long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear);
//			return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//				int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//				if (joiningDate.getYear() != currentYear) {
//					if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
//						balance = 6;
//					}
//				}
//				leaveBalance.setBalance(balance);
//				return leaveBalanceRepository.save(leaveBalance).then();
//			});
//		}).then();
//	}

//	@Scheduled(cron = "0 0 * * * *")
//	public Mono<Void> updateCLBalancePeriodically() {
//		if (shouldStop) {
//			if (scheduledTask != null) {
//				scheduledTask.cancel(false);
//			}
//			return Mono.empty();
//		}
//		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
//			return updateCLBalance();
//		}).subscribe();
//		return Mono.empty();
//	}
//
//	public Mono<Void> updateCLBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType").retrieve().bodyToFlux(LeaveTypeVO.class);
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
//							if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 3) {
//								return updateCLForInitialYear(user.getId(), leaveType.getId());
//							}
//							return Mono.empty();
//						});
//			});
//		}).then();
//	}
//
//	public Mono<Void> updateCLForInitialYear(Integer userId, Integer leaveTypeId) {
//		LocalDate currentDate = LocalDate.now();
//		userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			int currentYear = currentDate.getYear();
//			LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
//			long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear);
//			return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//				int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//				if (joiningDate.getYear() == currentYear) {
//					if (leaveBalance.getLeaveAllocated() == 0 && leaveBalance.getBalance() == 0) {
//						if (months % 2 == 0) {
//							balance = (int) (months / 2);
//						} else {
//							balance = (int) (months / 2) + 1;
//						}
//					} else {
//						balance = leaveBalance.getBalance();
//					}
//
//				}
//
//				leaveBalance.setBalance(balance);
//				return saveCLLeaveBalance(leaveBalance);
//			});
//		}).subscribe();
//		return Mono.empty();
//	}
	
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
	            
	            if (currentBalance == 0 && leaveAllocated == 0) {
	                if (joiningDate.getYear() == currentYear) {
	                    if (months % 2 == 0) {
	                        balance = (int) (months / 2);
	                    } else {
	                        balance = (int) (months / 2) + 1;
	                    }
	                } else {
	                    balance = 6;
	                }
	            }
	            else {
	            	if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
						balance = 6;
					}
	            }
	            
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
	        System.out.println("yyyyy"+months);
	        return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
	            int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
	            int leaveAllocated = Optional.ofNullable(leaveBalance.getLeaveAllocated()).orElse(0);
				int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
	            
	            if (currentBalance == 0 && leaveAllocated == 0) {
	                if (joiningDate.getYear() == currentYear) {
	                    if (months % 2 == 0) {
	                        balance = (int) (months / 2);
	                    } else {
	                        balance = (int) (months / 2) + 1;
	                    }
	                } else {
	                    balance = 6;
	                }
	            }
	            else {
	            	if (currentDate.getDayOfMonth() == 1 && currentDate.getMonth() == Month.JANUARY) {
						balance = 6;
					}
	            }
	            
	            leaveBalance.setBalance(balance);
	            return leaveBalanceRepository.save(leaveBalance);
	        });
	    }).then();
	}

//	public Mono<Void> saveCLLeaveBalance(LeaveBalance leaveBalance) {
//		return leaveBalanceRepository.save(leaveBalance).doOnSuccess(savedBalance -> {
//			if (savedBalance != null) {
//				shouldStop = true;
//			}
//		}).then();
//	}

//	@Scheduled(cron = "0 0 * * * *")
//	public Mono<Void> updateMLBalancePeriodically() {
//		if (shouldStop) {
//			if (scheduledTask != null) {
//				scheduledTask.cancel(false);
//			}
//			return Mono.empty();
//		}
//		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
//			return updateCLBalance();
//		}).subscribe();
//		return Mono.empty();
//	}

//	public Mono<Void> updateMLBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType").retrieve().bodyToFlux(LeaveTypeVO.class);
//
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
//							if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 2) {
//								return updateMLForInitialYear(user.getId(), leaveType.getId());
//							}
//							return Mono.empty();
//						});
//			});
//		}).then();
//	}
//
//	public Mono<Void> updateMLForInitialYear(Integer userId, Integer leaveTypeId) {
//		LocalDate currentDate = LocalDate.now();
//		userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			int currentYear = currentDate.getYear();
//			LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
//			long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear);
//			return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//				int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//				if (joiningDate.getYear() == currentYear) {
//					if (leaveBalance.getLeaveAllocated() == 0 && leaveBalance.getBalance() == 0)
//
//					{
//						if (months % 2 == 0) {
//							balance = (int) (months / 2);
//						} else {
//							balance = (int) (months / 2) + 1;
//						}
//					} else {
//						balance = leaveBalance.getBalance();
//					}
//
//				}
//				leaveBalance.setBalance(balance);
//				return saveCLLeaveBalance(leaveBalance);
//			});
//		}).subscribe();
//		return Mono.empty();
//	}
//
//	public Mono<Void> saveMLLeaveBalance(LeaveBalance leaveBalance) {
//		return leaveBalanceRepository.save(leaveBalance).doOnSuccess(savedBalance -> {
//			if (savedBalance != null) {
//				shouldStop = true;
//			}
//		}).then();
//	}

//	@Scheduled(cron = "0 0 * * * *")
//	public Mono<Object> updateEmployeeMarriageLeaveBalancePeriodically() {
//		if (shouldStop) {
//			if (scheduledTask != null) {
//				scheduledTask.cancel(false);
//			}
//			return Mono.empty();
//		}
//		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
//			return updateEmployeeMarriageLeaveBalance();
//		}).subscribe();
//		return Mono.empty();
//	}
//
//	public Mono<Void> updateEmployeeMarriageLeaveBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType").retrieve().bodyToFlux(LeaveTypeVO.class);
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
//							if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 5) {
//								return updateMarriageLeaveForAYear(user.getId(), leaveType.getId());
//							}
//							return Mono.empty();
//						});
//			});
//		}).then();
//	}
//
//	public Mono<Void> updateMarriageLeaveForAYear(Integer userId, Integer leaveTypeId) {
//		return userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			LocalDate currentDate = LocalDate.now();
//			long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);
//			if (daysSinceJoining >= 365) {
//				int maternityLeaveDays = 3;
//				return updateAndSaveMarriageLeaveBalance(userId, leaveTypeId, maternityLeaveDays);
//			} else {
//				return Mono.empty();
//			}
//		}).then();
//	}
//
//	private Mono<Void> updateAndSaveMarriageLeaveBalance(Integer userId, Integer leaveTypeId, int newBalance) {
//		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//			if (leaveBalance.getLeaveAllocated() == 0 && leaveBalance.getBalance() == 0) {
//				leaveBalance.setBalance(newBalance);
//			}
//			return leaveBalanceRepository.save(leaveBalance).doOnSuccess(savedBalance -> {
//				if (savedBalance != null) {
//					shouldStop = true;
//				}
//			}).then();
//		});
//	}

//	@Scheduled(cron = "0 0 * * * *")
//	public Mono<Object> updateEmployeePaternityLeaveBalancePeriodically() {
//		if (shouldStop) {
//			if (scheduledTask != null) {
//				scheduledTask.cancel(false);
//			}
//			return Mono.empty();
//		}
//		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
//			return updateEmployeePaternityLeaveBalance();
//		}).subscribe();
//		return Mono.empty();
//	}
//
//	public Mono<Void> updateEmployeePaternityLeaveBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType").retrieve().bodyToFlux(LeaveTypeVO.class);
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
//							if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 11) {
//								return updatePaternityLeaveForAYear(user.getId(), leaveType.getId());
//							}
//							return Mono.empty();
//						});
//			});
//		}).then();
//	}
//
//	public Mono<Void> updatePaternityLeaveForAYear(Integer userId, Integer leaveTypeId) {
//		return userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			LocalDate currentDate = LocalDate.now();
//			long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);
//			if (daysSinceJoining >= 365) {
//				int paternityLeaveDays = 3;
//				return updateAndSavePaternityLeaveBalance(userId, leaveTypeId, paternityLeaveDays);
//			} else {
//				return Mono.empty();
//			}
//		}).then();
//	}
//
//	private Mono<Void> updateAndSavePaternityLeaveBalance(Integer userId, Integer leaveTypeId, int newBalance) {
//		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//			if (leaveBalance.getLeaveAllocated() == 0 && leaveBalance.getBalance() == 0) {
//				leaveBalance.setBalance(newBalance);
//			}
//			return leaveBalanceRepository.save(leaveBalance).doOnSuccess(savedBalance -> {
//				if (savedBalance != null) {
//					shouldStop = true;
//				}
//			}).then();
//		});
//	}
//
//	@Scheduled(cron = "0 0 * * * *")
//	public Mono<Object> updateEmployeeBerevementLeaveBalancePeriodically() {
//		if (shouldStop) {
//			if (scheduledTask != null) {
//				scheduledTask.cancel(false);
//			}
//			return Mono.empty();
//		}
//		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
//			return updateEmployeeBerevementLeaveBalance();
//		}).subscribe();
//		return Mono.empty();
//	}
//
//	public Mono<Void> updateEmployeeBerevementLeaveBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType").retrieve().bodyToFlux(LeaveTypeVO.class);
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
//							if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 6) {
//								return updateBerevementLeaveForAYear(user.getId(), leaveType.getId());
//							}
//							return Mono.empty();
//						});
//			});
//		}).then();
//	}
//
//	public Mono<Void> updateBerevementLeaveForAYear(Integer userId, Integer leaveTypeId) {
//		return userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			LocalDate currentDate = LocalDate.now();
//			long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);
//			if (daysSinceJoining >= 365) {
//				int berevementLeaveDays = 3;
//				return updateAndSaveBerevementLeaveBalance(userId, leaveTypeId, berevementLeaveDays);
//			} else {
//				return Mono.empty();
//			}
//		}).then();
//	}
//
//	private Mono<Void> updateAndSaveBerevementLeaveBalance(Integer userId, Integer leaveTypeId, int newBalance) {
//		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//			if (leaveBalance.getLeaveAllocated() == 0 && leaveBalance.getBalance() == 0) {
//				leaveBalance.setBalance(newBalance);
//			}
//			return leaveBalanceRepository.save(leaveBalance).doOnSuccess(savedBalance -> {
//				if (savedBalance != null) {
//					shouldStop = true;
//				}
//			}).then();
//		});
//	}

//	@Scheduled(cron = "0 0 * * * *")
//	public Mono<Object> updateEmployeeMaternityLeaveBalancePeriodically() {
//		if (shouldStop) {
//			if (scheduledTask != null) {
//				scheduledTask.cancel(false);
//			}
//			return Mono.empty();
//		}
//		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
//			return updateEmployeeMaternityLeaveBalance();
//		}).subscribe();
//		return Mono.empty();
//	}
//
//	public Mono<Void> updateEmployeeMaternityLeaveBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType").retrieve().bodyToFlux(LeaveTypeVO.class);
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
//							if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 7) {
//								return updateMaternityLeaveForAYear(user.getId(), leaveType.getId());
//							}
//							return Mono.empty();
//						});
//			});
//		}).then();
//	}
//
//	public Mono<Void> updateMaternityLeaveForAYear(Integer userId, Integer leaveTypeId) {
//		return userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			LocalDate currentDate = LocalDate.now();
//			long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);
//			if (daysSinceJoining >= 365) {
//				int maternityLeaveDays = 182;
//				return updateAndSaveMaternityLeaveBalance(userId, leaveTypeId, maternityLeaveDays);
//			} else {
//				return Mono.empty();
//			}
//		}).then();
//	}
//
//	private Mono<Void> updateAndSaveMaternityLeaveBalance(Integer userId, Integer leaveTypeId, int newBalance) {
//		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//			if (leaveBalance.getLeaveAllocated() == 0 && leaveBalance.getBalance() == 0) {
//				leaveBalance.setBalance(newBalance);
//			}
//			return leaveBalanceRepository.save(leaveBalance).doOnSuccess(savedBalance -> {
//				if (savedBalance != null) {
//					shouldStop = true;
//				}
//			}).then();
//		});
//	}

//	@Scheduled(cron = "0 0 * * * *")
//	public Mono<Object> updateEmployeeMiscarriageLeaveBalancePeriodically() {
//		if (shouldStop) {
//			if (scheduledTask != null) {
//				scheduledTask.cancel(false);
//			}
//			return Mono.empty();
//		}
//		Mono.delay(Duration.ofMillis(0)).flatMap(delay -> {
//			return updateEmployeeMiscarriageLeaveBalance();
//		}).subscribe();
//		return Mono.empty();
//	}
//
//	public Mono<Void> updateEmployeeMiscarriageLeaveBalance() {
//		Flux<UserProfile> users = userProfileRepository.findAll();
//		Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "leave/getAllLeaveType").retrieve().bodyToFlux(LeaveTypeVO.class);
//		return users.flatMapSequential(user -> {
//			return leaveTypes.flatMapSequential(leaveType -> {
//				return leaveBalanceRepository.findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//						.switchIfEmpty(Mono.just(new LeaveBalance())).flatMap(leaveBalance -> {
//							if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 8) {
//								return updateMiscarriageLeaveForAYear(user.getId(), leaveType.getId());
//							}
//							return Mono.empty();
//						});
//			});
//		}).then();
//	}
//
//	public Mono<Void> updateMiscarriageLeaveForAYear(Integer userId, Integer leaveTypeId) {
//		return userProfileRepository.findById(userId).flatMap(user -> {
//			LocalDate joiningDate = user.getJoiningDate();
//			LocalDate currentDate = LocalDate.now();
//			long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);
//			if (daysSinceJoining >= 365) {
//				int miscarriageLeaveDays = 42;
//				return updateAndSaveMiscarriageLeaveBalance(userId, leaveTypeId, miscarriageLeaveDays);
//			} else {
//				return Mono.empty();
//			}
//		}).then();
//	}
//
//	private Mono<Void> updateAndSaveMiscarriageLeaveBalance(Integer userId, Integer leaveTypeId, int newBalance) {
//		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
//			if (leaveBalance.getLeaveAllocated() == 0 && leaveBalance.getBalance() == 0) {
//				leaveBalance.setBalance(newBalance);
//			}
//			return leaveBalanceRepository.save(leaveBalance).doOnSuccess(savedBalance -> {
//				if (savedBalance != null) {
//					shouldStop = true;
//				}
//			}).then();
//		});
//	}

	@Override
	public Mono<Void> DeductEmployeeLeaveAllocated(Integer userId, Integer leaveTypeId, Integer noOfDays) {
		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
			Integer leaveAllocated = leaveBalance.getLeaveAllocated();
			int newLeaveAllocated = leaveAllocated - noOfDays;
			leaveBalance.setLeaveAllocated(newLeaveAllocated);
			return leaveBalanceRepository.save(leaveBalance).then();
		});
	}

	@Override
	public Mono<Void> AddEmployeeLeaveAllocated(Integer userId, Integer leaveTypeId, Integer noOfDays) {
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
	    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId).flatMap(leaveBalance -> {
	        int balance = leaveBalance.getBalance();
	        int newBalance = balance - noOfDays;

	        if (newBalance < 0) {
	        	return Mono.just("Insufficient leave balance to apply this leave");
	        } else {
	            leaveBalance.setBalance(newBalance);
	            return leaveBalanceRepository.save(leaveBalance)
	                .then(Mono.just("Leave balance updated successfully"));
	        }
	    });
	}

	@Override
	public Flux<UserProfileVO> getAllUsers() {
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
		return userProfileRepository.findUsersWithManagers().flatMap(users -> {
			UserProfileVO userVO = commonMapper.mapToUserProfileVO(users);
			return Flux.just(userVO);
		});
	}

	@Override
	public Flux<LeaveBalanceVO> getLeaveBalanceByUsername(String userName) {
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
		return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, LeaveTypeId)
				.map(leaveBalance -> commonMapper.mapLeaveBalanceFromBO(leaveBalance));
	}

}