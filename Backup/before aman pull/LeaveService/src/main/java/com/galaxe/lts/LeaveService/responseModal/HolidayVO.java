package com.galaxe.lts.LeaveService.responseModal;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class HolidayVO {
	
	private Integer id;
	
	private String holidayReason;
	
	private LocalDate holidayDate;
	
	private boolean isEnabled;
	
	private String message;
	
}
