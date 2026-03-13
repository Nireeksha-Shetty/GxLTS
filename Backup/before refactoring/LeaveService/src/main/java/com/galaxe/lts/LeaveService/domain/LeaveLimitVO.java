package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class LeaveLimitVO {

	private Integer id;

	private Integer leaveId;
	
	private Integer roleId;
	
	private Integer limitAllowed;
	
	private String leaveType;
	
	private String role;
	
	private String message;
	
}
