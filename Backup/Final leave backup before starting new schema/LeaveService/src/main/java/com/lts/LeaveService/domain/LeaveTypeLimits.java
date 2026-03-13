package com.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LEAVE_TYPE_LIMITS")
public class LeaveTypeLimits extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("LEAVE_TYPE_ID")
	private Integer leaveTypeId;

	@Column("ALLOCATION")
	private Integer allocation;

	@Column("IS_ENABLED")
	private boolean isEnabled;

}
