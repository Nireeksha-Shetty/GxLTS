package com.lts.userservice.service.serviceImpl;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.Month;
import java.time.temporal.ChronoUnit;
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

import com.lts.userservice.domain.ApprovingAuthorities;
import com.lts.userservice.domain.LeaveBalance;
import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SwipeInDetails;
import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.domain.UserRole;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.UserProfileVO;
import com.lts.userservice.repository.ApprovingAuthoritiesRepository;
import com.lts.userservice.repository.LeaveBalanceRepository;
import com.lts.userservice.repository.RoleRepository;
import com.lts.userservice.repository.SwipeInDetailsRepository;
import com.lts.userservice.repository.UserProfileRepository;
import com.lts.userservice.repository.UserRoleRepository;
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
	CommonMapper commonMapper;

	static final Logger log = LogManager.getLogger(UserProfileServiceImpl.class);

//	public Mono<UserProfileVO> getUserProfileByUserName(String userName) {
//	    return userProfileRepository.findByUsername(userName)
//	        .flatMap(user -> {
//	            System.out.println(user.getId());
//	            return userRoleRepository.findByFkUserId(user.getId())
//	                .collectList()
//	                .zipWhen(userRoles -> {
//	                    Flux<Role> roles = Flux.fromIterable(userRoles)
//	                        .flatMap(userRole -> roleRepository.findById(userRole.getFkRoleId()));
//	                    user.setUserRole(roles);
//	                    UserProfileVO userProfileVO = commonMapper.mapToUserProfileVO(user);
//	                    return Mono.just(userProfileVO);
//	                })
//	                .map(Tuple2::getT2); // Extract the UserProfileVO from the Tuple2
//	        });
//	}
	
	public Mono<UserProfileVO> getUserProfileByUserName(String userName) {
		
		   Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build()
		            .get()
		            .uri("http://localhost:8083/leave/getAllLeaveType")
		            .retrieve()
		            .bodyToFlux(LeaveTypeVO.class);

		    // Subscribe to the Flux and process its elements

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
	
//	@Override
//	public Flux<UserProfileVO> getApprovingManagerByUserName(String userName) {
//	    // Find the user by userName
//	    return userProfileRepository.findByUsername(userName)
//	        .doOnError(error -> {
//	            // Log the error related to finding the user
//	            System.err.println("Error while finding the user: " + error.getMessage());
//	        })
//	        .doOnNext(user-> System.out.println(user.getId()))
//	        .flatMapMany(user -> {
//	            Flux<ApprovingAuthorities> approvingAuthorities = approvingAuthoritiesRepository.findByUserId(user.getId())
//	                .doOnError(error -> {
//	                    // Log the error related to finding approving authorities
//	                    System.err.println("Error while finding approving authorities: " + error.getMessage());
//	                });
//
//	            return approvingAuthorities.flatMap(approvingAuthority ->
//	                userProfileRepository.findById(approvingAuthority.getManagerId())
//	                    .doOnError(error -> {
//	                        // Log the error related to finding the manager user
//	                        System.err.println("Error while fetching manager user: " + error.getMessage());
//	                    })
//	                    .map(managerUser -> commonMapper.mapToUserProfileVO(managerUser))
//	                    .doOnError(error -> {
//	                        // Log the error related to mapping to UserProfileVO
//	                        System.err.println("Error while mapping to UserProfileVO: " + error.getMessage());
//	                    })
//	            );
//	        });
//	}
	
	@Override
	public Flux<UserProfileVO> getApprovingManagerByUserName(String userName) {
	    // Find the user by userName
	    return userProfileRepository.findByUsername(userName)
	        .flatMapMany(user -> {
	            // Find the approving authorities for the user
	            return approvingAuthoritiesRepository.findByUserId(user.getId())
	                .flatMap(approvingAuthority -> {
	                    // Find the manager user by managerId
	                    return userProfileRepository.findById(approvingAuthority.getManagerId())
	                        .map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
	                });
	        });
	}
	
	@Override
	public Flux<UserProfileVO> getApprovingDepartmentHeadByUserName(String userName) {
		 return userProfileRepository.findByUsername(userName)
			        .flatMapMany(user -> {
			            // Find the approving authorities for the user
			            return approvingAuthoritiesRepository.findByUserId(user.getId())
			                .flatMap(approvingAuthority -> {
			                    // Find the manager user by managerId
			                    return userProfileRepository.findById(approvingAuthority.getDepartmentHeadId())
			                        .map(managerUser -> commonMapper.mapToUserProfileVO(managerUser));
			                });
			        });
	}


	
	//service for getting user by emp code
	@Override
	public Mono<UserProfileVO> getUserProfileByEmpCode(String empCode) {
		return userProfileRepository.findByEmpCode(empCode)
				.flatMap(user -> Mono.just(commonMapper.mapToUserProfileVO(user)));
	}

//	@Override
//	public Flux<UserProfileVO> getApprovingManagerByUserName(String userName) {
//		// TODO Auto-generated method stub
//		return null;
//	}
	
//	 @Scheduled(fixedDelay = 2000) // Run every 2 seconds
//	    public  Mono<Void>  updateEmployeeLeaveBalance() {
//	        // Fetch all users
//	        Flux<UserProfile> users = userProfileRepository.findAll();
//
//	        // Fetch all leave types
//	        Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build()
//	                .get()
//	                .uri("http://localhost:8082/leave/getAllLeaveType")
//	                .retrieve()
//	                .bodyToFlux(LeaveTypeVO.class);
//	        
//	        System.out.println(leaveTypes);
//
//	        Flux<Void> result = users
//	                .flatMap(user -> {
//	                	 System.out.println("Processing user: " + user.getUsername());
//	                    // Check if the user has a leave balance record for each leave type
//	                    return leaveTypes
//	                            .flatMap(leaveType -> leaveBalanceRepository
//	                                    .findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//	                                    .doOnNext(leaveBalance -> {
//	                                        // Print leave balance information
//	                                        System.out.println("Leave balance for user " + user.getUsername() + " and leave type " + leaveType.getId() + ": " + leaveBalance);
//	                                    })
//	                                    .defaultIfEmpty(new LeaveBalance())
//	                                    .doOnNext(leaveBalance -> {
//	                                        // Print leave balance information
//	                                        System.out.println("Leave balance for user " + user.getUsername() + " and leave type " + leaveType.getId() + ": " + leaveBalance);
//	                                    })
//	                                    .flatMap(leaveBalance -> {
//	                                        if (leaveBalance.getId() == null) {
//	                                        	System.out.println("enterd here");
//	                                            // If no leave balance record exists, create one
//	                                            LeaveBalance newLeaveBalance = new LeaveBalance();
//	                                            newLeaveBalance.setUserId(user.getId());
//	                                            newLeaveBalance.setLeaveTypeId(leaveType.getId());
//	                                            return leaveBalanceRepository.save(newLeaveBalance)
//	                                                    .then(updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId()));
//	                                        } else {
//	                                        	System.out.println("enterd here 1");
//	                                            // Leave balance record exists, just update it
//	                                            return updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId());
//	                                        }
//	                                    })
//	                                    
//	                            );
//	                });
//
//	        result.subscribe();
//	        return result.then();
//	    }
	
	
	
	
//	public Mono<Void> updateEmployeeLeaveBalance() {
//	    // Fetch all users
//	    Flux<UserProfile> users = userProfileRepository.findAll();
//
//	    // Fetch all leave types
//	    Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build()
//	            .get()
//	            .uri("http://localhost:8082/leave/getAllLeaveType")
//	            .retrieve()
//	            .bodyToFlux(LeaveTypeVO.class);
//
//	    return users
//	        .flatMapSequential(user -> {
//	            System.out.println("Processing user: " + user.getUsername());
//
//	            return leaveTypes
//	                .flatMapSequential(leaveType -> leaveBalanceRepository
//	                    .findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
//	                    .switchIfEmpty(Mono.just(new LeaveBalance()))
//	                    .flatMap(leaveBalance -> {
//	                        if (leaveBalance.getId() == null) {
//	                            LeaveBalance newLeaveBalance = new LeaveBalance();
//	                            newLeaveBalance.setUserId(user.getId());
//	                            newLeaveBalance.setLeaveTypeId(leaveType.getId());
//	                            return leaveBalanceRepository.save(newLeaveBalance)
//	                                .then(updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId()));
//	                        } else {
//	                            return updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId());
//	                        }
//	                    })
//	                );
//	        })
//	        .then();
//	}

//	 
//	// Implement the updateTypeLeave method to return a Mono<Void>
//	 private Mono<Void> updateTypeLeave(Integer userId, Integer leaveTypeId) {
//	     // Your implementation here
//
//	     // Example: Update leave balance and return Mono<Void>
//	     return leaveBalanceRepository.updateLeaveBalance(userId, leaveTypeId)
//	             .then(Mono.empty());
//	 }
	 
	 @Override
		public Mono<Void> updateLeaveBalanceBasedOnType(Integer userId, Integer leaveTypeId) {
		 
		  switch (leaveTypeId) {
          case 1:
              return updateEarnedLeaveBalance(userId, leaveTypeId);
          case 2:
              return updateCLMLBalance(userId, leaveTypeId);
          case 3:
              return updateCLMLBalance(userId, leaveTypeId);
          case 5:
              return updateMarriageBereavementPaternityLeaveBalance(userId, leaveTypeId);
          case 6:
              return updateMarriageBereavementPaternityLeaveBalance(userId, leaveTypeId);
          case 11:
              return updateMarriageBereavementPaternityLeaveBalance(userId, leaveTypeId);
          case 7:
              return updateMaternityLeaveBalance(userId, leaveTypeId);
          case 8:
              return updateMiscarriageLeaveBalance(userId, leaveTypeId);
          // Add more cases as needed for different leave types
          default:
              return Mono.empty(); // Default action if leave type is not handled
      }
	 
	 }
	
//workingggg
//	@Override
//	public Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
//	    LocalDate currentDate = LocalDate.now();
//
//	    // Get the user's joining date from the user table
//	    return userProfileRepository.findById(userId)
//	            .flatMap(user -> {
//	                LocalDate joiningDate = user.getJoiningDate();
//
//	                // Calculate the number of months between joiningDate and currentDate
//	                long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), currentDate.withDayOfMonth(1));
//	                return Flux.range(0, (int) months)
//	                        .flatMap(i -> {
//	                            LocalDate startOfMonth = joiningDate.plusMonths(i);
//	                            LocalDate endOfMonth = startOfMonth.plusMonths(1).minusDays(1);
//
//	                            // Get swipeInDetails for the user and month
//	                            return swipeInDetailsService.getSwipeInDetailsForUserMonth(userId, startOfMonth, endOfMonth)
//	                                    .collectList()
//	                                    .map(swipeInDetails -> {
//	                                        int totalLeaveBalance = 0; // Initialize totalLeaveBalance for each month
//
//	                                        // Filter and count the swipeInDetails for daysPresent with >= 4 hours
//	                                        long daysPresent = swipeInDetails.stream()
//	                                                .filter(details -> isTotalInTimeHoursGreaterThanOrEqual(details.getTotalInTimeHours(), 4))
//	                                                .count();
//	                                   
//	                                        if (daysPresent >= 15) {
//	                                            totalLeaveBalance++; // Increment totalLeaveBalance
//	                                        }
//	                                     
//	                                        // Print totalLeaveBalance for this month
//
//	                                        return totalLeaveBalance;
//	                                    });
//	                           
//	                        })
//	                        .collectList()
//	                        .flatMap(totalLeaveBalances -> {
//	                          
//	                            int totalBalance = totalLeaveBalances.stream().mapToInt(Integer::intValue).sum();
//
//
//	               
//
//	                            return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
//	                              
//	                                .flatMap(leaveBalance -> {
//	                                    leaveBalance.setBalance(totalBalance);
//	                                    return leaveBalanceRepository.save(leaveBalance)
//	                                     
//	                                        .then(); // Ensure completion before moving on
//	                                });
//	                        })
//	                        .then();
//	            });
//	}
	
	
	 @Override
	 public Mono<Void> updateEarnedLeaveBalance(Integer userId, Integer leaveTypeId) {
		 LocalDate currentDate = LocalDate.now();
		 
	     LocalDate endOfMonth = currentDate.withDayOfMonth(currentDate.lengthOfMonth());
	     System.out.println("End of the current month: " + endOfMonth);
	     // Check if the current date is the end of the month
	     if (currentDate.equals(endOfMonth)) {
	         return userProfileRepository.findById(userId)
	             .flatMap(user -> {
	                 LocalDate joiningDate = user.getJoiningDate();

	                 // Calculate the number of months between joiningDate and currentDate
	                 long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), currentDate.withDayOfMonth(1));

	                 // Create an AtomicInteger to store and increment the balance
	                 AtomicInteger balance = new AtomicInteger(0);

	                 // Get the leave balance
	                 return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
	                     .flatMap(leaveBalance -> {
	                         int currentBalance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);

	                         // Calculate the number of days present for the current month
	                         return swipeInDetailsService.getSwipeInDetailsForUserMonth(userId, currentDate.withDayOfMonth(1), endOfMonth)
	                             .collectList()
	                             .map(swipeInDetails -> {
	                                 // Filter and count the swipeInDetails for daysPresent with >= 4 hours
	                                 long daysPresent = swipeInDetails.stream()
	                                     .filter(details -> isTotalInTimeHoursGreaterThanOrEqual(details.getTotalInTimeHours(), 4))
	                                     .count();

	                                 if (daysPresent >= 15) {
	                                     balance.incrementAndGet(); // Increment balance
	                                 }

	                                 // Calculate the updated balance
	                                 int updatedBalance = currentBalance + balance.get();
	                                 System.out.println("updatedBalance"+ updatedBalance);

	                                 // Update leave balance and save it
	                                 leaveBalance.setBalance(updatedBalance);
	                                 return leaveBalance;
	                             });
	                     })
	                     .flatMap(updatedLeaveBalance -> leaveBalanceRepository.save(updatedLeaveBalance))
	                     .then();
	             });
	     } else {
	         return Mono.empty(); // Do nothing if it's not the end of the month
	     }
	 }

	 
	@Scheduled(cron = "*/5 * * * * *")
	public Mono<Object> updateEmployeeLeaveBalancePeriodicallyMarriage() {
	    // Delay the execution for 0 milliseconds (immediately)
		 if (shouldStop) {
	            if (scheduledTask != null) {
	                scheduledTask.cancel(false); // Cancel the scheduled task
	            }
	            return Mono.empty(); // Stop executing if the flag is set to true
	        }
	    Mono.delay(Duration.ofMillis(0))
	        .flatMap(delay -> {
	            // Your updateEmployeeLeaveBalance logic here
	            return updateEmployeeLeaveBalancemarriage();
	        })
	        .subscribe(); // Ensure subscription to trigger execution
		return Mono.empty();
	}
	 
	 public Mono<Void> updateEmployeeLeaveBalancemarriage() {
		 System.out.println("Hi");
		    // Fetch all users
		    Flux<UserProfile> users = userProfileRepository.findAll();

		    // Fetch all leave types
		    Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build()
		            .get()
		            .uri("http://localhost:8082/leave/getAllLeaveType")
		            .retrieve()
		            .bodyToFlux(LeaveTypeVO.class);

		    return users
		        .flatMapSequential(user -> {

		            return leaveTypes
		                .flatMapSequential(leaveType -> {
		                    // Use flatMapSequential for better synchronization
		                    return leaveBalanceRepository
		                        .findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
		                        .switchIfEmpty(Mono.just(new LeaveBalance()))
		                        .flatMap(leaveBalance -> {
		                            if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 5 || leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 6 || leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 11) {
		                            	return updateMarriageForCurrentYearBalance(user.getId(), leaveType.getId());
		                            }
									return Mono.empty();
		                        });
		                });
		        })
		        .then();
		}
	 

		public Mono<Void> updateMarriageForCurrentYearBalance(Integer userId, Integer leaveTypeId) {
			 // Get the user's joining date from the user table
		    return userProfileRepository.findById(userId)
		            .flatMap(user -> {
		                LocalDate joiningDate = user.getJoiningDate();
		                LocalDate currentDate = LocalDate.now();
		                // Calculate the difference in days between the joining date and current date
		                long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);

		                // Check if the user has completed one year (365 days) from the joining date
		                if (daysSinceJoining >= 365) {
		                    // Calculate the number of days in 26 weeks (182 days)
		                    int maternityLeaveDays = 3;

		                    // Update the leave balance in the database
		                    return updateAndSaveLeaveBalance(userId, leaveTypeId, maternityLeaveDays);

		                } else {
		                    // If the user hasn't completed one year, do nothing
		                    return Mono.empty();
		                }
		            })
		            .then(); // Complete the Mono<Void>
		}

	

		private Mono<Void> updateAndSaveLeaveBalance(Integer userId, Integer leaveTypeId, int newBalance) {
		    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
		            .flatMap(leaveBalance -> {
		                leaveBalance.setBalance(12222);
		                return leaveBalanceRepository.save(leaveBalance)
		                        .doOnSuccess(savedBalance -> {
		                            // Check if the save operation was successful and set the flag accordingly
		                            if (savedBalance != null) {
		                                shouldStop = true;
		                                System.out.println("jj"); // Set the flag to true to stop future executions
		                            }
		                        })
		                        .then();
		            });
		}
	    
	    @Scheduled(cron = "*/5 * * * * *")
		public Mono<Object> updateEmployeeLeaveBalancePeriodically() {
		    // Delay the execution for 0 milliseconds (immediately)
			 if (shouldStop) {
		            if (scheduledTask != null) {
		                scheduledTask.cancel(false); // Cancel the scheduled task
		            }
		            return Mono.empty(); // Stop executing if the flag is set to true
		        }
		    Mono.delay(Duration.ofMillis(0))
		        .flatMap(delay -> {
		            // Your updateEmployeeLeaveBalance logic here
		            return updateEmployeeLeaveBalance1();
		        })
		        .subscribe(); // Ensure subscription to trigger execution
			return Mono.empty();
		}
		 
		 public Mono<Void> updateEmployeeLeaveBalance1() {
			 System.out.println("Hi");
			    // Fetch all users
			    Flux<UserProfile> users = userProfileRepository.findAll();

			    // Fetch all leave types
			    Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build()
			            .get()
			            .uri("http://localhost:8082/leave/getAllLeaveType")
			            .retrieve()
			            .bodyToFlux(LeaveTypeVO.class);

			    return users
			        .flatMapSequential(user -> {

			            return leaveTypes
			                .flatMapSequential(leaveType -> {
			                    // Use flatMapSequential for better synchronization
			                    return leaveBalanceRepository
			                        .findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
			                        .switchIfEmpty(Mono.just(new LeaveBalance()))
			                        .flatMap(leaveBalance -> {
			                            if (leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 2 || leaveBalance.getId() != null && leaveBalance.getLeaveTypeId() == 3) {
			                            	return updateCLMLForCurrentYearBalance(user.getId(), leaveType.getId());
			                            }
										return Mono.empty();
			                        });
			                });
			        })
			        .then();
			}
		 
		 public Mono<Void> updateCLMLForCurrentYearBalance(Integer userId, Integer leaveTypeId) {
			 System.out.println("hi");
			 System.out.println("shouldStop" + shouldStop);

		        LocalDate currentDate = LocalDate.now();

		        // Get the user's joining date from the user table
		        userProfileRepository.findById(userId)
		                .flatMap(user -> {
		                    LocalDate joiningDate = user.getJoiningDate();
		                    int currentYear = currentDate.getYear();

		                    // Calculate the number of months between joiningDate and currentDate
		                    LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
		                    long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear);

		                    // Fetch the current LeaveBalance
		                    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
		                            .flatMap(leaveBalance -> {
		                                int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);

		                                // Calculate the new balance based on conditions
		                                if (joiningDate.getYear() == currentYear) {
		                                    if (months % 2 == 0) {
		                                        balance = (int) (months / 2);
		                                    } else {
		                                        balance = (int) (months / 2) + 1;
		                                    }
		                                }

		                                leaveBalance.setBalance(70);

		                                // Save the updated LeaveBalance and check if it was successful
		                                return saveLeaveBalance(leaveBalance);
		                            });
		                })
		                .subscribe(); // Start the Mono subscription
				return Mono.empty();
		    }
		

		    public Mono<Void> saveLeaveBalance(LeaveBalance leaveBalance) {
		        return leaveBalanceRepository.save(leaveBalance)
		                .doOnSuccess(savedBalance -> {
		                	System.out.println(savedBalance);
		                    // Check if the save operation was successful and set the flag accordingly
		                    if (savedBalance != null) {
		                        shouldStop = true;
		                        System.out.println("jj");// Set the flag to true to stop future executions
		                    }
		                })
		                .then();
		    }
	    
	 public Mono<Void> updateEmployeeLeaveBalance() {
		 System.out.println("Hi");
		    // Fetch all users
		    Flux<UserProfile> users = userProfileRepository.findAll();

		    // Fetch all leave types
		    Flux<LeaveTypeVO> leaveTypes = webClientBuilder.build()
		            .get()
		            .uri("http://localhost:8082/leave/getAllLeaveType")
		            .retrieve()
		            .bodyToFlux(LeaveTypeVO.class);

		    return users
		        .flatMapSequential(user -> {

		            return leaveTypes
		                .flatMapSequential(leaveType -> {
		                    // Use flatMapSequential for better synchronization
		                    return leaveBalanceRepository
		                        .findByUserIdAndLeaveTypeId(user.getId(), leaveType.getId())
		                        .switchIfEmpty(Mono.just(new LeaveBalance()))
		                        .flatMap(leaveBalance -> {
		                            if (leaveBalance.getId() == null) {
		                                LeaveBalance newLeaveBalance = new LeaveBalance();
		                                newLeaveBalance.setUserId(user.getId());
		                                newLeaveBalance.setLeaveTypeId(leaveType.getId());
		                                
		                                // Save the newLeaveBalance and then update
		                                return leaveBalanceRepository.save(newLeaveBalance)
		                                    .then(updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId()));
		                            } else {
		                                // Leave balance record exists, just update it
		                                return updateLeaveBalanceBasedOnType(user.getId(), leaveType.getId());
		                            }
		                        });
		                });
		        })
		        .then();
		}
	private boolean isTotalInTimeHoursGreaterThanOrEqual(LocalTime totalInTime, int thresholdHours) {
	    int totalMinutes = totalInTime.getHour() * 60 + totalInTime.getMinute();
	    return totalMinutes >= thresholdHours * 60;
	}
	
	@Override
	public Mono<Void> updateCLMLBalance(Integer userId, Integer leaveTypeId) {
		LocalDate currentDate = LocalDate.now();

	    // Get the user's joining date from the user table
	    return userProfileRepository.findById(userId)
	            .flatMap(user -> {
	                LocalDate joiningDate = user.getJoiningDate();
	                int currentYear = currentDate.getYear();

	                // Calculate the number of months between joiningDate and currentDate
	                LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
	                long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear);

	                // Fetch the current LeaveBalance
	                return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
	                        .flatMap(leaveBalance -> {
	                        	int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0); // Assuming there's a getBalance() method
	                        	System.out.println("balance"+balance);
	                            // Calculate the new balance based on conditions
	                        	System.out.println(joiningDate.getYear()+currentYear);
	                            if (joiningDate.getYear() == currentYear) {
	                            	if (currentDate.getMonth() == Month.JANUARY) {
		                                // If it's January, credit 6 leaves
		                                balance = 6;
		                            }

	                            }

	                            
	                            // Update the leave balance
	                            leaveBalance.setBalance(balance);

	                            // Save the updated LeaveBalance
	                            return leaveBalanceRepository.save(leaveBalance)
	                            .then();
	                        });
	            })
	            .then(); // Complete the Mono<Void>
	}
	
//	@Scheduled(fixedDelay = 10000)
//    public Mono<Void> updateCLMLForCurrentYearBalance(Integer userId, Integer leaveTypeId) {
//        LocalDate currentDate = LocalDate.now();
//        ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
//
//        // Get the user's joining date from the user table
//        userProfileRepository.findById(userId)
//                .flatMap(user -> {
//                    LocalDate joiningDate = user.getJoiningDate();
//                    int currentYear = currentDate.getYear();
//
//                    // Calculate the number of months between joiningDate and currentDate
//                    LocalDate lastDayOfYear = currentDate.withMonth(12).withDayOfMonth(31);
//                    long months = ChronoUnit.MONTHS.between(joiningDate.withDayOfMonth(1), lastDayOfYear);
//
//                    // Fetch the current LeaveBalance
//                    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
//                            .flatMap(leaveBalance -> {
//                                int balance = Optional.ofNullable(leaveBalance.getBalance()).orElse(0);
//
//                                // Calculate the new balance based on conditions
//                                if (joiningDate.getYear() == currentYear) {
//                                    if (months % 2 == 0) {
//                                        balance = (int) (months / 2);
//                                    } else {
//                                        balance = (int) (months / 2) + 1;
//                                    }
//                                }
//
//                                leaveBalance.setBalance(balance);
//
//                                // Save the updated LeaveBalance
//                                leaveBalanceRepository.save(leaveBalance);
//
//                                // Schedule a task to stop the scheduler after executing
//                                scheduler.schedule(() -> scheduler.shutdown(), 0, TimeUnit.MILLISECONDS);
//
//                                return Mono.empty();
//                            });
//                })
//                .subscribe(); // Start the Mono subscription
//
//        // Shutdown the scheduler after a certain timeout (adjust the timeout as needed)
//        scheduler.schedule(() -> scheduler.shutdown(), 1, TimeUnit.MINUTES);
//    }
//	
	
	   


	
	
	@Override
	public Mono<Void> updateMaternityLeaveBalance(Integer userId, Integer leaveTypeId) {
	    // Get the user's joining date from the user table
	    return userProfileRepository.findById(userId)
	            .flatMap(user -> {
	                LocalDate joiningDate = user.getJoiningDate();
	                LocalDate currentDate = LocalDate.now();

	                // Calculate the difference in days between the joining date and current date
	                long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);

	                // Check if the user has completed one year (365 days) from the joining date
	                if (daysSinceJoining >= 365) {
	                    // Calculate the number of days in 26 weeks (182 days)
	                    int maternityLeaveDays = 182;

	                    // Update the leave balance in the database
	                    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
	                            .flatMap(leaveBalance -> {
	                                leaveBalance.setBalance(maternityLeaveDays);
	                                return leaveBalanceRepository.save(leaveBalance);
	                            });
	                } else {
	                    // If the user hasn't completed one year, do nothing
	                    return Mono.empty();
	                }
	            })
	            .then(); // Complete the Mono<Void>
	}
	
	@Override
	public Mono<Void> updateMiscarriageLeaveBalance(Integer userId, Integer leaveTypeId) {
	    // Get the user's joining date from the user table
	    return userProfileRepository.findById(userId)
	            .flatMap(user -> {
	                LocalDate joiningDate = user.getJoiningDate();
	                LocalDate currentDate = LocalDate.now();

	                // Calculate the difference in days between the joining date and current date
	                long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);

	                // Check if the user has completed one year (365 days) from the joining date
	                if (daysSinceJoining >= 365) {
	                    // Calculate the number of days in 26 weeks (182 days)
	                    int maternityLeaveDays = 42;

	                    // Update the leave balance in the database
	                    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
	                            .flatMap(leaveBalance -> {
	                                leaveBalance.setBalance(maternityLeaveDays);
	                                return leaveBalanceRepository.save(leaveBalance);
	                            });
	                } else {
	                    // If the user hasn't completed one year, do nothing
	                    return Mono.empty();
	                }
	            })
	            .then(); // Complete the Mono<Void>
	}

	@Override
	public Mono<Void> updateMarriageBereavementPaternityLeaveBalance(Integer userId, Integer leaveTypeId) {
		 // Get the user's joining date from the user table
	    return userProfileRepository.findById(userId)
	            .flatMap(user -> {
	                LocalDate joiningDate = user.getJoiningDate();
	                LocalDate currentDate = LocalDate.now();
	                // Calculate the difference in days between the joining date and current date
	                long daysSinceJoining = ChronoUnit.DAYS.between(joiningDate, currentDate);

	                // Check if the user has completed one year (365 days) from the joining date
	                if (daysSinceJoining >= 365) {
	                    // Calculate the number of days in 26 weeks (182 days)
	                    int maternityLeaveDays = 3;

	                    // Update the leave balance in the database
	                    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
	                            .flatMap(leaveBalance -> {
	                                leaveBalance.setBalance(maternityLeaveDays);
	                                return leaveBalanceRepository.save(leaveBalance)
	                                		.then();
	                            });
	                } else {
	                    // If the user hasn't completed one year, do nothing
	                    return Mono.empty();
	                }
	            })
	            .then(); // Complete the Mono<Void>
	}

	@Override
	public Mono<Void> AddEmployeeLeaveBalance(Integer userId, Integer leaveTypeId) {
	    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
	            .flatMap(leaveBalance -> {
	                int balance = leaveBalance.getBalance();
	                int newBalance = balance + 1;
	                leaveBalance.setBalance(newBalance);
	                return leaveBalanceRepository.save(leaveBalance).then();
	            });
	}

	@Override
	public Mono<Void> DeductEmployeeLeaveBalance(Integer userId, Integer leaveTypeId) {
	    return leaveBalanceRepository.findByUserIdAndLeaveTypeId(userId, leaveTypeId)
	            .flatMap(leaveBalance -> {
	                int balance = leaveBalance.getBalance();
	                int newBalance = balance - 1;
	                leaveBalance.setBalance(newBalance);
	                return leaveBalanceRepository.save(leaveBalance).then();
	            });
	}




	

}