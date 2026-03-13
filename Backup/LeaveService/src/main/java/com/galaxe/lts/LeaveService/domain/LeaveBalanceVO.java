package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class LeaveBalanceVO {

	private Integer id;

	private Integer leaveId;
	
	private Integer userId;
	
	private Integer balanceLeave;
	
	private String remarks;
	
	private String leaveType;
	
}
