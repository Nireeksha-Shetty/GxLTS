package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_SYSTEM_CONFIG")
public class SystemConfig extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("MODULE_NAME")
	private String moduleName;
	
	@Column("CONSTANT_NAME")
	private String constantName;
	
	@Column("CONSTANT_VALUE")
	private Integer constantValue;
	
	@Column("DESCRIPTION")
	private String description;

	
}
