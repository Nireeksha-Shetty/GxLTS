package com.lts.travelservice.domain;

import lombok.Data;

@Data
public class TravelLocationVO {
	
	private Integer id;

	private String travelLocation;

	private String locationDescription;

	private boolean isEnabled;
}
