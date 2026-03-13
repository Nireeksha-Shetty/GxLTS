package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class SystemConfigVO {

	private Integer id;

	private String moduleName;
	
	private String constantName;
	
	private Integer constantValue;
	
	private String description;
}
