package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class UserDeptMasterVO {

	private Integer id;

	private Long  locCode;
	
	private String  deptName;
	
	private String  deptDesc;
	
	private boolean isEnabled;
	
	private String remarks;
}
