package com.galaxe.lts.holidayservice.domain;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.galaxe.lts.holidayservice.entity.HolidayLocation;
import com.galaxe.lts.holidayservice.responseModal.CityDto;
import com.galaxe.lts.holidayservice.service.serviceImpl.HolidayLocationDeserializer;
import com.galaxe.lts.holidayservice.service.serviceImpl.HolidayLocationSerializer;

import lombok.Data;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Data
public class HolidayVO {

	private Integer id;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate holidayDate;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;

	private String holidayDay;

	private String holidayName;

	private boolean isOptional;

	private boolean isEnabled;
	
	private String message;
	
	private String warning;
	
	private String holidayLocationName;
	
	private Integer holidayLocationId;
	
	private String holidayType;
	
    private Integer year;
    
    private String locationNames;
	
	@JsonSerialize(using = HolidayLocationSerializer.class)
	@JsonDeserialize(using = HolidayLocationDeserializer.class)
	private Flux<CityDto> holidayLocation;

}
