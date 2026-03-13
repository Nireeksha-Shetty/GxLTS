package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class UserOfficeLocationMasterVO {
	
	private Integer id;

	private Long  locCode;
	
	private String locAddress;
	
	private String country;
	
	private String state;
	
	private String city;
	
	private Long  pin;
	
	private boolean isEnabled;
	
	private String remarks;
}
