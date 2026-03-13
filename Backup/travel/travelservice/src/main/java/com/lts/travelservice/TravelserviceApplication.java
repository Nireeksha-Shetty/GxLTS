package com.lts.travelservice;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

//import com.lts.common.utils.mapper.CommonMapper;
//import com.lts.common.utils.mapper.CommonMapperImpl;

/*import brave.sampler.Sampler;*/


@SpringBootApplication
public class TravelserviceApplication {

	private final static Logger LOGGER = LoggerFactory.getLogger(TravelserviceApplication.class);
	
	public static void main(String[] args) {
		SpringApplication.run(TravelserviceApplication.class, args);
		LOGGER.info("Travel Service Application Started Successfully");
	}
	
//	@Bean
//	public CommonMapper getCommonMapper() {
//		return new CommonMapperImpl();
//	}
	
/*	@Bean
	public Sampler sampler() {
		return Sampler.ALWAYS_SAMPLE;
	}*/
	
}
