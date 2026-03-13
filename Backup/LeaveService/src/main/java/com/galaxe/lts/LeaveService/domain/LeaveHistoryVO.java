package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class LeaveHistoryVO {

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
	
	private Integer approverId;
	
	private String userComment;
	
	private String approverComment;
	
	private String leaveSubCategory;
	
	private String username;
	
	private String approverName;
	
	private String leaveStatus;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate appliedDate;
	
	private List<Integer> managerId;
	
	private List<Integer> accountHeadId;
	
	private List<Integer> indiaHeadId;
	
	private List<Integer> hrHeadId;

}
