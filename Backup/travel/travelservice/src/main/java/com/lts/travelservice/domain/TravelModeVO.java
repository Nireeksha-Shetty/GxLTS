package com.lts.travelservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class TravelModeVO {
	
	private Integer id;

	private String travelMode;

	private String travelModeDescription;

	private boolean isEnabled;
	
}
