package com.lts.leaveservice.modal;

import java.sql.Date;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.lts.leaveservice.domain.LeaveType;
import com.lts.leaveservice.enums.LeaveStatus;

import lombok.Data;
import reactor.core.publisher.Mono;

@Data
public class LeaveVO {

    private Integer id;

    private String leaveDescription;

    private String approvingAuthorities;

//    private LeaveStatus status;
    
    private String username;
    
    private String message;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date fromDate;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date toDate;

    private Integer userId;

    private Integer leaveTypeId;
    
    private Mono<LeaveType> leaveType;
}