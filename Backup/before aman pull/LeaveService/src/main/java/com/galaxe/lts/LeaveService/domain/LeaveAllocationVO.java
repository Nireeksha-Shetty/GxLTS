package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class LeaveAllocationVO {
	
	private Integer id;

	private Integer leaveId;
	
	private Integer userId;
	
	private Integer noOfLeaveInDays;
	
	private String remarks;
	
	private String leaveType;

}
