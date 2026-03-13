package com.galaxe.lts.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.domain.UserSessionRecord;

@Repository
public interface UserSessionRecordRepository extends JpaRepository<UserSessionRecord, Integer> {

	Optional<UserSessionRecord> findByUserId(Integer userId);

}