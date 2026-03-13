package com.lts.LeaveService.domain;

import lombok.Data;

@Data
public class LeaveSubCategoryMasterVO {
	
	  private Integer id;
	  
	  private Integer leaveCategoryId;

	  private String leaveSubCategory;
	  	  
	  private String leaveDescription;
	  
	  private String remarks;

	  private boolean isEnabled;

	  private String message;

}

