package com.galaxe.lts.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.domain.Leave;
import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.User;

@Repository
public interface LeaveRepository extends JpaRepository<Leave, Integer> {

	List<Leave> findByUser(User user);

}
