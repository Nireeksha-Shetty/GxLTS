package com.lts.leaveservice.modal;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.lts.leaveservice.domain.LeaveType;

import lombok.Data;

@Data
public class LeaveTypeVO {

    private Integer id;

    private String leaveType;

    private boolean isEnabled;

    private Integer fkLeaveCategoryId;
}