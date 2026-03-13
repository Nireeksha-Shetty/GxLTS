package com.lts.travelservice.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table(name="LTS_TRAVEL_MODE_MASTER")
public class TravelMode extends BaseEntity<String>{
	
	@Id
	private Integer id;

	@Column("TRAVEL_MODE")
	private String travelMode;

	@Column("TRAVEL_MODE_DESCRIPTION")
	private String travelModeDescription;

	@Column("IS_ENABLED")
	private boolean isEnabled;
	
}
