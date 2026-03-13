package com.lts.LeaveService.modal;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class LeaveTypeLimitsVO {

	private Integer id;

	private Integer leaveTypeId;

	private Integer allocation;
	
	private String leaveType;

	private boolean isEnabled;
	
	private String message;
	
}
