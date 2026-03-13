package com.lts.userservice.service.serviceImpl;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.lts.userservice.domain.SwipeInDetails;
import com.lts.userservice.repository.MenuRepository;
import com.lts.userservice.repository.SwipeInDetailsRepository;
import com.lts.userservice.service.swipeInDetailsService;

import reactor.core.publisher.Flux;

@Service
public class swipeInDetailsServiceImpl implements swipeInDetailsService {

	@Autowired
	SwipeInDetailsRepository swipeInDetailsRepository;
	
	 public Flux<SwipeInDetails> getSwipeInDetailsForUserMonth(Integer userId, LocalDate startDate, LocalDate endDate) {
	        return swipeInDetailsRepository.findByUserIdAndSwipeDateBetween(userId, startDate, endDate);
	    }
}
