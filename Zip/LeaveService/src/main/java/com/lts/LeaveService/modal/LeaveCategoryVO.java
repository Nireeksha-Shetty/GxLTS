package com.lts.LeaveService.modal;

import lombok.Data;

@Data
public class LeaveCategoryVO {

  private Integer id;

  private String leaveCategory;

  private boolean isEnabled;

}