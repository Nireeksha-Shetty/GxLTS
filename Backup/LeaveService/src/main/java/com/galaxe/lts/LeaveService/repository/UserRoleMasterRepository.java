package com.galaxe.lts.LeaveService.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.LeaveService.entity.UserOfficeLocationMaster;
import com.galaxe.lts.LeaveService.entity.UserRoleMaster;

@Repository
public interface UserRoleMasterRepository extends ReactiveCrudRepository<UserRoleMaster, Integer> {

}
