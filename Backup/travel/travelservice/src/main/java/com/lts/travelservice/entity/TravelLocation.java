package com.lts.travelservice.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table(name = "LTS_TRAVEL_LOCATION_MASTER")
public class TravelLocation extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("TRAVEL_LOCATION")
	private String travelLocation;

	@Column("TRAVEL_LOCATION_DESCRIPTION")
	private String travelLocationDescription;

	@Column("IS_ENABLED")
	private boolean isEnabled;
	
}
