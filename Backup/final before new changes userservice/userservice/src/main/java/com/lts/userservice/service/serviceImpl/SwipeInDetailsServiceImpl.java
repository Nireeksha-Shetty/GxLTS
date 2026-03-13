package com.lts.userservice.service.serviceImpl;

import java.time.LocalDate;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.lts.userservice.domain.SwipeInDetails;
import com.lts.userservice.repository.MenuRepository;
import com.lts.userservice.repository.SwipeInDetailsRepository;
import com.lts.userservice.service.swipeInDetailsService;

import reactor.core.publisher.Flux;

@Service
public class SwipeInDetailsServiceImpl implements swipeInDetailsService {

    @Autowired
    SwipeInDetailsRepository swipeInDetailsRepository;

    private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

    public Flux<SwipeInDetails> getSwipeInDetailsForUserMonth(Integer userId, LocalDate startDate, LocalDate endDate) {
//        LOGGER.info("SwipeIn Details For UserMonth fetched Successfully");
        return swipeInDetailsRepository.findByUserIdAndSwipeDateBetween(userId, startDate, endDate);
    }
}