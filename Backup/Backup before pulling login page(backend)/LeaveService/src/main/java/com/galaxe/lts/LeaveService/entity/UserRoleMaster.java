package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_USER_ROLE_MASTER")
public class UserRoleMaster extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("ROLE_NAME")
	private String roleName;
	
	@Column("ROLE_DESCRIPTION")
	private String roleDescription;
	
	@Column("GRADE")
	private String grade;
	
	@Column("LEVEL")
	private Integer level;
	
	@Column("IS_ENABLED")
	private boolean isEnabled;
	
	@Column("REMARKS")
	private String remarks;

}

