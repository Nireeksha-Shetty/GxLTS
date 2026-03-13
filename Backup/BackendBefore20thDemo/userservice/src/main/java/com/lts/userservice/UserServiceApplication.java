package com.lts.userservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.lts.userservice.utils.mapper.CommonMapper;
import com.lts.userservice.utils.mapper.CommonMapperImpl;

@SpringBootApplication
@EnableScheduling
public class UserServiceApplication {


	public static void main(String[] args) {
		SpringApplication.run(UserServiceApplication.class, args);
	}
	
//	@Bean
//	public CommonMapper getCommonMapper() {
//		return new CommonMapperImpl();
//	}

}
