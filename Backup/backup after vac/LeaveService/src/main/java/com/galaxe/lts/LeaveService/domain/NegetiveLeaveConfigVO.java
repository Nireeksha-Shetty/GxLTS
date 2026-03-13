package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class NegetiveLeaveConfigVO {

	private Integer id;

	private Integer leaveId;
	
	private Integer roleId;

	private Integer negativeAllowed;
	
	private String leaveType;
	
	private String role;
	
	private String message;
}
