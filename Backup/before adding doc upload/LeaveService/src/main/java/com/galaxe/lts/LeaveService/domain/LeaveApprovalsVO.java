package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;
@Data
public class LeaveApprovalsVO {

	private Integer id;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;

	private Integer userId;

	private String leaveDesc;
	
	private Integer leaveId;

	private Integer noOfDays;
	
	private String message;
		
	private String userComment;
	
	private String approverComment;
	
	private String leaveSubCategory;
	
	private String username;
		
	private String leaveStatus;

}
