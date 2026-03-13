package com.lts.LeaveService.modal;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class NegetiveLeaveConfigVO {

	private Integer id;

	private Integer fkLeaveId;
	
	private Integer fkRoleId;

	private Integer negativeAllowed;
	
	private String leaveType;
	
	private String role;
	
	private String message;
}
