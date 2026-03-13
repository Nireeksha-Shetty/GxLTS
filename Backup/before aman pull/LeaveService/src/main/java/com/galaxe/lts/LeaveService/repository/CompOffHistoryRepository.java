package com.galaxe.lts.LeaveService.repository;

import java.time.LocalDate;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import org.springframework.web.reactive.function.client.WebClient.Builder;

import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.entity.CompOffHistory;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface CompOffHistoryRepository extends ReactiveCrudRepository<CompOffHistory, Integer> {

	Flux<CompOffHistory> findByUserId(Integer userId);

	Flux<CompOffHistory> findByUserIdAndDate(Integer userId, LocalDate date);

}
