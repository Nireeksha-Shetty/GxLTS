package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class LeaveCategoryMasterVO {
	
	  private Integer id;

	  private String leaveCategory;
	  	  
	  private String leaveDescription;
	  
	  private String remarks;

	  private boolean isEnabled;

	  private String message;

	  
}
