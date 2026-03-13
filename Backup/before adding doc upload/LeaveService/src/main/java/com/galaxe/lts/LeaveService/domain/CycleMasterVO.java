package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class CycleMasterVO {

	private Integer id;

	private String cycleName;

	private String description;

	private String remarks;
	
	private String message;

	private boolean isEnabled;
}
