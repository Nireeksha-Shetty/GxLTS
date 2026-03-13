package com.galaxe.lts.LeaveService.responseModal;


import lombok.Data;

@Data
public class UserProfileVO {
	
    private Integer id;
    
    private String message;
    
	private String firstName;
	
	private String empCode;

	private String lastName;
	
	private String location;
}