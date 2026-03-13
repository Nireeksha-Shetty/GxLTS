package com.galaxe.lts.holidayservice.domain;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.galaxe.lts.holidayservice.entity.HolidayLocation;
import com.galaxe.lts.holidayservice.responseModal.LocationDto;
import com.galaxe.lts.holidayservice.service.serviceImpl.HolidayLocationDeserializer;
import com.galaxe.lts.holidayservice.service.serviceImpl.HolidayLocationSerializer;

import lombok.Data;
import reactor.core.publisher.Flux;

@Data
public class HolidayVO {

	private Integer id;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate holidayDate;

	private String holidayDay;

	private String holidayName;

	private boolean isOptional;

	private Integer optionalGroup;

	private boolean isEnabled;
	
	private String message;
	
	@JsonSerialize(using = HolidayLocationSerializer.class)
	@JsonDeserialize(using = HolidayLocationDeserializer.class)
	private Flux<LocationDto> holidayLocation;
	
}
