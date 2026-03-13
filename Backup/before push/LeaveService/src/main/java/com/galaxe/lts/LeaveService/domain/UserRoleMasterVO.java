package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class UserRoleMasterVO {

	private Integer id;

	private String roleName;
	
	private String roleDescription;
	
	private String grade;
	
	private Integer level;
	
	private boolean isEnabled;
	
	private String remarks;
}
