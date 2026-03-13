package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_USER_DEPT_MASTER")
public class UserDeptMaster extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("DEPT_CODE")
	private Long  locCode;
	
	@Column("DEPT_NAME")
	private String  deptName;
	
	@Column("DEPT_DESC")
	private String  deptDesc;
	
	@Column("IS_ENABLED")
	private boolean isEnabled;
	
	@Column("REMARKS")
	private String remarks;

}
