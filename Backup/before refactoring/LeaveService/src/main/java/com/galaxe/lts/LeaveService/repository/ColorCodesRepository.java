package com.galaxe.lts.LeaveService.repository;

import com.galaxe.lts.LeaveService.entity.LtsColorMaster;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ColorCodesRepository extends ReactiveCrudRepository<LtsColorMaster,Integer> {

}
