package com.lts.leaveservice.modal;

import java.sql.Date;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.lts.leaveservice.enums.LeaveStatus;

import lombok.Data;

@Data
public class UserProfile {
	
    private Integer id;
    
    private String message;
    
	private String firstName;

	private String lastName;
	
	

}
