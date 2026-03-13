package com.galaxe.lts.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.domain.ApprovalAuthority;
import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.domain.User;

@Repository
public interface ApprovalAuthorityRepository extends JpaRepository<ApprovalAuthority, Integer> {

	List<ApprovalAuthority> findByEmployee(User user);

}
