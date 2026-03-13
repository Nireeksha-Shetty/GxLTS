package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class StatusMasterVO {

	private Integer id;

	private String statusName;

	private String statusDesc;

	private String remarks;

	private boolean isEnabled;
	
	private String message;
	
}
