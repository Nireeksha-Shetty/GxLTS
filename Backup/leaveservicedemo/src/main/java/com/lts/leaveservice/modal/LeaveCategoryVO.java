package com.lts.leaveservice.modal;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
public class LeaveCategoryVO {

  private Integer id;

  private String leaveCategory;

  private boolean isEnabled;

}