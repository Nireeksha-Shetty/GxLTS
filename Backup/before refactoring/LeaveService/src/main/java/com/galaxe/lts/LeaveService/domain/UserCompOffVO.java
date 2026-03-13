package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class UserCompOffVO {
	
	private Integer id;

	private Integer workedHours;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate workedOn;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;
	
	private String compOffDescription;	
	
	private String message;	
	
	private String approverComment;
	
	private String compOffStatus;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate registeredOn;
}
