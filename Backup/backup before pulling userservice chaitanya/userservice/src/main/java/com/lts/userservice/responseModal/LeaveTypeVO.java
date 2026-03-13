package com.lts.userservice.responseModal;

import lombok.Data;
import reactor.core.publisher.Mono;

@Data
public class LeaveTypeVO {

    private Integer id;

    private String leaveType;

    private boolean isEnabled;

    private Integer fkLeaveCategoryId;
}