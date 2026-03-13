package com.galaxe.lts.LeaveService.responseModal;

import lombok.Data;

@Data
public class SystemConfigVO {

	private Integer id;

	private String moduleName;
	
	private String constantName;
	
	private Integer constantValue;
	
	private String description;
}
