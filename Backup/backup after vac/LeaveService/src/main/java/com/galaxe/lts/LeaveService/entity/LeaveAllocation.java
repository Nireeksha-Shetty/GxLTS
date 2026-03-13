package com.galaxe.lts.LeaveService.entity;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
@Table("LTS_LEAVE_ALLOCATION")
public class LeaveAllocation extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("FK_LEAVE_ID")
	private Integer leaveId;
	
	@Column("FK_USER_ID")
	private Integer userId;
	
	@Column("NO_OF_LEAVE_IN_DAYS")
	private Integer noOfLeaveInDays;
	
	@Column("REMARKS")
	private String remarks;

}
