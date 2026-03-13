package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_CYCLE_MASTER")
public class CycleMaster extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("CYCLE_NAME")
	private String cycleName;

	@Column("DESCRIPTION")
	private String description;

	@Column("REMARKS")
	private String remarks;

	@Column("IS_ENABLED")
	private boolean isEnabled;

}
