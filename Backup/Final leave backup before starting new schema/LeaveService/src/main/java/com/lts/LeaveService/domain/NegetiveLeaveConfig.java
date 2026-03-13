package com.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_NEGETIVE_LEAVE_CONFIG")
public class NegetiveLeaveConfig extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("FK_LEAVE_ID")
	private Integer fkLeaveId;
	
	@Column("FK_ROLE_ID")
	private Integer fkRoleId;
	
	@Column("NEGATIVE_ALLOWED")
	private Integer negativeAllowed;
	
}
