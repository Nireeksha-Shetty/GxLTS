package com.galaxe.lts.LeaveService.repository;

import com.galaxe.lts.LeaveService.entity.LeaveHistory;
import com.galaxe.lts.LeaveService.entity.WorkFromHomeHistory;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.LocalDate;

@Repository
public interface WorkFromHomeHistoryRepository extends ReactiveCrudRepository<WorkFromHomeHistory,Integer> {
    Flux<WorkFromHomeHistory> findAllByUserId(Integer userId);

    Mono<Boolean> existsByUserIdAndFromDate(Integer userId, LocalDate fromDate);

    Flux<WorkFromHomeHistory> findByUserIdAndFromDateGreaterThanEqualAndToDateLessThanEqual(
            Integer userId, LocalDate fromDate, LocalDate toDate);
}
