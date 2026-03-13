package com.galaxe.lts.holidayservice.domain;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class UserHolidayVO {
	private Integer id;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate holidayDate;

	private String holidayDay;

	private String holidayType;
	
	private String holidayName;

	private boolean isOptional;

	private boolean isEnabled;
	
	private String message;
	
}
