package com.galaxe.lts.holidayservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class HolidayLocationVO {

	private Integer id;
	
	private Integer locationId;
	
	private Integer holidayId;
	
	private String locationName;
	
}
