package com.galaxe.lts.LeaveService.domain;

import lombok.Data;
import org.springframework.data.relational.core.mapping.Column;

@Data
public class LtsColorMasterVO {

    private Integer id;

    private Integer leaveId;

    private String leaveType;

    private String colorDescription;

    private String shortForm;

    private String colorCode;

    private Boolean isEnabled;
}
