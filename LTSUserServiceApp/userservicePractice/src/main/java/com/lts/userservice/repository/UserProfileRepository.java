//package com.lts.userservice.repository;
//
//import java.util.List;
//
//import org.springframework.data.repository.reactive.ReactiveCrudRepository;
//import org.springframework.stereotype.Repository;
//
//import com.lts.userservice.domain.UserProfile;
//
//@Repository
//public interface UserProfileRepository extends ReactiveCrudRepository<UserProfile, Integer> {
//
//	List<UserProfile> findByEmail(String email);
//  	List<UserProfile> findByUserName(String userName);
//	UserProfile findByEmpCode(String empCode);
//}