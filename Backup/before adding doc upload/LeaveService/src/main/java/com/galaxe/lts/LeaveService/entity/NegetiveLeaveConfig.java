package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_NE_LEAVE_CONFIG")
public class NegetiveLeaveConfig extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("FK_LEAVE_ID")
	private Integer leaveId;
	
	@Column("FK_ROLE_ID")
	private Integer roleId;
	
	@Column("NEGATIVE_ALLOWED")
	private Integer negativeAllowed;
	
}
