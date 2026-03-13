package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_LEAVE_STATUS")
public class LeaveStatus extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("FK_LEAVE_HIS_ID")
	private Integer leaveId;
	
	@Column("FK_USER_APPROVER_ID")
	private Integer approverId;
	
	@Column("FK_USER_DELEGATION_ID")
	private Integer userDelegationId;
	
	@Column("FK_STATUS_ID")
	private Integer statusId;
	
	@Column("APPROVED_LEVEL")
	private Integer approverLevel;
	
	@Column("USER_COMMENT")
	private String userComment;
	
	@Column("APPROVER_COMMENT")
	private String approverComment;

}
