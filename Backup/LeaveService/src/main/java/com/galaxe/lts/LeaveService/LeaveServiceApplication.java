package com.galaxe.lts.LeaveService;

import brave.sampler.Sampler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapperImpl;

@EnableScheduling
@SpringBootApplication
public class LeaveServiceApplication {
	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);
	public static void main(String[] args) {
		SpringApplication.run(LeaveServiceApplication.class, args);
		LOGGER.info("Leave Service Application Started Successfully");
	}
	@Bean
	public Sampler sampler() {
		return Sampler.ALWAYS_SAMPLE;
	}

//	@Bean
//	public CommonMapper getCommonMapper() {
//		return new CommonMapperImpl();
//	}

}
