package com.galaxe.lts.LeaveService.repository;

import java.time.LocalDate;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import org.springframework.web.reactive.function.client.WebClient.Builder;

import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.domain.UserCompOffVO;
import com.galaxe.lts.LeaveService.entity.CompOffHistory;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface CompOffHistoryRepository extends ReactiveCrudRepository<CompOffHistory, Integer> {

	Flux<CompOffHistory> findByUserId(Integer userId);

	Flux<CompOffHistory> findByUserIdAndWorkedOn(Integer userId, LocalDate date);

	Flux<CompOffHistory> findByUserIdAndWorkedOnLessThanEqual(Integer userId, LocalDate toDate);

	Flux<CompOffHistory> findByUserIdAndWorkedOnGreaterThanEqual(Integer userId, LocalDate fromDate);

	Flux<CompOffHistory> findByUserIdAndWorkedOnGreaterThanEqualAndWorkedOnLessThanEqual(Integer userId, LocalDate fromDate,
			LocalDate toDate);

}
