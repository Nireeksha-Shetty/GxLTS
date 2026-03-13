package com.galaxe.lts.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.domain.Menu;

@Repository
public interface LeaveCategoryRepository extends JpaRepository<LeaveCategory, Integer> {

	List<LeaveCategory> findByLeaveCategory(String leaveCategory);
	
	Optional<LeaveCategory> findById(Integer categoryId);

}