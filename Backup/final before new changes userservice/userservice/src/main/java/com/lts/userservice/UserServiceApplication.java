package com.lts.userservice;

import brave.sampler.Sampler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.lts.userservice.utils.mapper.CommonMapper;
//import com.lts.userservice.utils.mapper.CommonMapperImpl;

@SpringBootApplication
@EnableScheduling
public class UserServiceApplication {

	private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

	public static void main(String[] args) {
		SpringApplication.run(UserServiceApplication.class, args);
		LOGGER.info("User Service Application Started Successfully");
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
