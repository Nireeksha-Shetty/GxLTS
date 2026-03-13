package com.galaxe.lts.LeaveService.domain;

import lombok.Data;

@Data
public class LeaveSubCategoryMasterVO {
	
	  private Integer id;
	  
	  private Integer leaveCategoryId;

	  private String leaveSubCategory;
	  	  
	  private String leaveDescription;
	  
	  private String remarks;
	  
	  private String leaveCategory;

	  private boolean isEnabled;

	  private String message;

}

