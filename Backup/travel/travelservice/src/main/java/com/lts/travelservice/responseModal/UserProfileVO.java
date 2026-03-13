package com.lts.travelservice.responseModal;

import lombok.Data;

@Data
public class UserProfileVO {
	private Integer id;

	private String firstName;

	private String lastName;

	private String empCode;
	
	private String username;
	
	private String location;
}