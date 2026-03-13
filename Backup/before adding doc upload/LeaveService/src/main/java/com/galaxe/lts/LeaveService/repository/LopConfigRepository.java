package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LopConfig;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Repository
public interface LopConfigRepository extends ReactiveCrudRepository<LopConfig, Integer> {


}

