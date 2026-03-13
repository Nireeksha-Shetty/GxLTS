package com.lts.leaveservice.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Data;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LEAVE_TYPE")
public class LeaveType {

    @Id
    private Integer id;

    @Column("LEAVE_TYPE")
    private String leaveType;

    @Column("IS_ENABLED")
    private boolean isEnabled;

    @Column("FK_LEAVE_CATEGORY_ID")
    private Integer fkLeaveCategoryId;
}