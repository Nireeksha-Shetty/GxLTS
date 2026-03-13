package com.galaxe.lts.LeaveService.domain;

import lombok.Data;

@Data
public class LeaveConsumedVO {
//	private Integer id;
	
	private Integer userId;
	
	private Integer noOfLeaveInDays;
		
	private String leaveType;
}
