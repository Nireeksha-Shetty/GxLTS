package com.galaxe.lts.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.Menu;

@Repository
public interface LeaveTypeRepository extends JpaRepository<LeaveType, Integer> {

	List<LeaveType> findByLeaveType(String leaveType);

}