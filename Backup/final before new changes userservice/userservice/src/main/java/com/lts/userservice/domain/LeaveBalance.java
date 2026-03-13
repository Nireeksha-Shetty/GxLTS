package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;
import reactor.core.publisher.Flux;

@Table("LEAVE_BALANCE")
@Data
public class LeaveBalance {

	@Id
	private Integer id;

	@Column("user_id")
	private Integer userId;

	@Column("leave_type_id")
	private Integer leaveTypeId;

	@Column("balance")
	private Integer balance;

	@Column("leave_allocated")
	private Integer leaveAllocated;

	@Column("REMARKS")
	private String remarks;

	@Transient
	private String leaveType;

}