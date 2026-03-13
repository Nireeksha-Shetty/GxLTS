package com.galaxe.lts.holidayservice.responseModal;

import lombok.Data;

@Data
public class SystemConfigDto {
	
	private Integer id;

	private String moduleName;
	
	private String constantName;
	
	private Integer constantValue;
	
	private String description;

}
