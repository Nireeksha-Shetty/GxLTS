package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_STATUS_MASTER")
public class StatusMaster extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("STATUS_NAME")
	private String statusName;

	@Column("STATUS_DESC")
	private String statusDesc;

	@Column("REMARKS")
	private String remarks;

	@Column("IS_ENABLED")
	private boolean isEnabled;

}
