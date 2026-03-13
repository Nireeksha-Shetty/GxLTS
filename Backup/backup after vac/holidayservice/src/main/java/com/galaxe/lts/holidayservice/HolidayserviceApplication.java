package com.galaxe.lts.holidayservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import com.galaxe.lts.holidayservice.utils.mapper.CommonMapper;
//import com.galaxe.lts.holidayservice.utils.mapper.CommonMapperImpl;

@SpringBootApplication
public class HolidayserviceApplication {

	public static void main(String[] args) {
		SpringApplication.run(HolidayserviceApplication.class, args);
	}
	
//	@Bean
//	public CommonMapper getCommonMapper() {
//		return new CommonMapperImpl();
//	}

}
