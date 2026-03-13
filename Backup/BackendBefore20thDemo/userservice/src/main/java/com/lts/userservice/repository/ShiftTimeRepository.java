package com.lts.userservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;

import com.lts.userservice.domain.ShiftTime;

public interface ShiftTimeRepository extends ReactiveCrudRepository<ShiftTime, Integer>{

}
