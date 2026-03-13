package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_LOP_CONFIG")
public class LopConfig extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("FK_LEAVE_ID")
	private Integer leaveId;

	@Column("FK_USER_ID")
	private Integer userId;

	@Column("FK_CYCLE_ID")
	private Integer cycleId;

}
