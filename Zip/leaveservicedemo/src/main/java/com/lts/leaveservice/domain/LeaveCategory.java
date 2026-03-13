package com.lts.leaveservice.domain;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LEAVE_CATEGORY")
public class LeaveCategory {

    @Id
    private Integer id;

    @Column("LEAVE_CATEGORY")
    private String leaveCategory;

    @Column("IS_ENABLED")
    private boolean isEnabled;

}