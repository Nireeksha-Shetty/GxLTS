package com.lts.userservice.repository;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.ApprovingAuthorities;
import com.lts.userservice.modal.UserProfileVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface ApprovingAuthoritiesRepository extends ReactiveCrudRepository<ApprovingAuthorities, Integer> {

	Flux<ApprovingAuthorities> findByUserId(Integer id);

	Flux<ApprovingAuthorities> findByManagerId(Integer id);

}
