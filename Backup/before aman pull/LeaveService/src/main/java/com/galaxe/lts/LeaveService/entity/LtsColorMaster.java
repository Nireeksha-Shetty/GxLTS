package com.galaxe.lts.LeaveService.entity;

import lombok.Data;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

@Data
@Table("LTS_COLOR_MASTER")
public class LtsColorMaster extends  BaseEntity<String>{

    @Column("ID")
    private Integer id;

    @Column("FK_LEAVE_ID")
    private Integer leaveId;

    @Column("COLOR_DESCIPTION")
    private String colorDescription;

    @Column("SHORT_FORM")
    private String shortForm;

    @Column("COLOR_CODE")
    private String colorCode;

    @Column("IS_ENABLED")
    private Boolean isEnabled;

}
