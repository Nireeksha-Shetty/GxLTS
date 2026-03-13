package com.lts.userservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.UserProfile;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, Integer> {

	List<UserProfile> findByEmail(String email);
  	List<UserProfile> findByUserName(String userName);
	UserProfile findByEmpCode(String empCode);
}