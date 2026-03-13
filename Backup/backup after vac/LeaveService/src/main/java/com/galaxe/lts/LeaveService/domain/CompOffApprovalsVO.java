package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class CompOffApprovalsVO {

	private Integer id;

	private Integer workedHours;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate workedOn;
	
	private String compOffDescription;	
	
	private Integer userId;
	
	private String message;	
		
	private String approverComment;

	private String compOffStatus;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate registeredOn;
	
	private String username;
	
}
