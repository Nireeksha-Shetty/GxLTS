package com.galaxe.lts.holidayservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class OptionalHolidayVO {

	private Integer id;

	private Integer userId;
	
	private Integer holidayId;
	
}
