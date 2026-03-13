package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_LEAVE_SUB_CATEGORY_MASTER")
public class LeaveSubCategoryMaster extends BaseEntity<String>{

  @Id
  private Integer id;

  @Column("FK_LEAVE_CATEGORY_ID")
  private Integer leaveCategoryId;
  
  @Column("LEAVE_SUB_CATEGORY")
  private String leaveSubCategory;
  
  @Column("LEAVE_DESCRIPTION")
  private String leaveDescription;
  
  @Column("REMARKS")
  private String remarks;

  @Column("IS_ENABLED")
  private boolean isEnabled;
	
}
