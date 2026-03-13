package com.galaxe.lts.LeaveService.repository;

import java.time.LocalDate;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;
import com.galaxe.lts.LeaveService.entity.LeaveLimit;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LeaveHistoryRepository extends ReactiveCrudRepository<LeaveHistory, Integer> {

    Flux<LeaveHistory> findByUserIdAndLeaveId(Integer userId, Integer leaveId);

    Flux<LeaveHistory> findByUserId(Integer userId);

    Flux<LeaveHistory> findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(
            Integer userId, LocalDate fromDate, LocalDate toDate);

    Mono<LeaveHistory> findByUserIdAndFromDateAndToDate(Integer userId, LocalDate fromDate, LocalDate toDate);

	Flux<LeaveHistory> findByUserIdAndLeaveIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(Integer userId, Integer leaveId,    
			LocalDate fromDate, LocalDate toDate);

	Flux<LeaveHistory> findByUserIdAndFromDateGreaterThanEqual(Integer userId, LocalDate fromDate);
	Flux<LeaveHistory> findByUserIdAndLeaveIdAndToDateLessThanEqual(Integer userId, Integer leaveId, LocalDate toDate);

	Flux<LeaveHistory> findByUserIdAndLeaveIdAndFromDateGreaterThanEqual(Integer userId, Integer leaveId, LocalDate fromDate);

	Flux<LeaveHistory> findByUserIdAndToDateLessThanEqual(Integer userId, LocalDate fromDate);

	Flux<LeaveHistory> findByUserIdAndFromDateGreaterThanEqualOrToDateLessThanEqual(Integer userId, LocalDate fromDate,
			LocalDate toDate);
	
}


