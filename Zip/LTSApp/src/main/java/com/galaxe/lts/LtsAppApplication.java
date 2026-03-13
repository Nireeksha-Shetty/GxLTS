package com.galaxe.lts;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import com.galaxe.common.utils.mapper.CommonMapper;
import com.galaxe.common.utils.mapper.CommonMapperImpl;

@SpringBootApplication
public class LtsAppApplication {

	public static void main(String[] args) {
		SpringApplication.run(LtsAppApplication.class, args);
	}
	
	@Bean
	public CommonMapper getCommonMapper() {
		return new CommonMapperImpl();
	}

}
