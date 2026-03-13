package com.lts.leaveservice.domain;

import java.sql.Date;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.lts.leaveservice.enums.LeaveStatus;
import com.lts.leaveservice.service.impl.MonoLeaveTypeDeserializer;
import com.lts.leaveservice.service.impl.MonoLeaveTypeSerializer;

import lombok.Data;
import reactor.core.publisher.Mono;

@Data
@Table("LEAVE")
public class Leave {

    @Id
    private Integer id;

    @Column("LEAVE_DESCRIPTION")
    private String leaveDescription;

    @Column("APPROVING_AUTHORITIES")
    private String approvingAuthorities;

    @Column("STATUS")
    private Integer status;

    @Column("FROM_DATE")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date fromDate;

    @Column("TO_DATE")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date toDate;

    @Column("USER_ID")
    private Integer userId;

    @Column("LEAVE_TYPE_ID")
    private Integer leaveTypeId;
    
    @JsonSerialize(using = MonoLeaveTypeSerializer.class)
	@JsonDeserialize(using = MonoLeaveTypeDeserializer.class)
    @Transient
    private Mono<LeaveType> leaveType;
    
    @Transient
    private String username;
    
    @Transient
    private LeaveStatus leaveStatus;
}