package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class UserLeaveVO {

	private Integer id;

	private String leaveDesc;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;

	private Integer userId;

	private Integer leaveId;

	private Integer noOfDays;
	
	private String message;
		
	private String userComment;
	
	private String approverComment;
	
	private String leaveSubCategory;
			
	private String leaveStatus;
		
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate appliedDate;
}
