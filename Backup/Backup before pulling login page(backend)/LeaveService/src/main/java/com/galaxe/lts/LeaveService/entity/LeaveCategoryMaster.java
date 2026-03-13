package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_LEAVE_CATEGORY_MASTER")
public class LeaveCategoryMaster extends BaseEntity<String>{

  @Id
  private Integer id;
  
  @Column("LEAVE_CATEGORY")
  private String leaveCategory;
  
  @Column("LEAVE_DESCRIPTION")
  private String leaveDescription;
  
  @Column("REMARKS")
  private String remarks;

  @Column("IS_ENABLED")
  private boolean isEnabled;
	
}
