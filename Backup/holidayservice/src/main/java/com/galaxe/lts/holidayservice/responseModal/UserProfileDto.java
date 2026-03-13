package com.galaxe.lts.holidayservice.responseModal;


import java.time.LocalDate;

import lombok.Data;

@Data
public class UserProfileDto {
	
    private Integer id;
    
	private String firstName;
	
	private String empCode;

	private String lastName;
	
    private LocalDate joiningDate;

    
}