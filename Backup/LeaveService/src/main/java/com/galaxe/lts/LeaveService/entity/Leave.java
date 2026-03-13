package com.galaxe.lts.LeaveService.entity;
//package com.lts.LeaveService.domain;
//
//import java.sql.Date;
//import java.time.LocalDate;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.annotation.Transient;
//import org.springframework.data.relational.core.mapping.Column;
//import org.springframework.data.relational.core.mapping.Table;
//
//import com.fasterxml.jackson.annotation.JsonFormat;
//import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
//import com.fasterxml.jackson.databind.annotation.JsonSerialize;
//import com.lts.LeaveService.enums.LeaveStatus;
//import com.lts.LeaveService.enums.ApproverStatus;
//import com.lts.LeaveService.serviceImpl.MonoLeaveTypeDeserializer;
//import com.lts.LeaveService.serviceImpl.MonoLeaveTypeSerializer;
//
//import lombok.Data;
//import reactor.core.publisher.Mono;
//
//@Data
//@Table("LEAVE")
//public class Leave extends BaseEntity<String> {
//
//    @Id
//    private Integer id;
//
//    @Column("LEAVE_DESCRIPTION")
//    private String leaveDescription;
//    
//    @Column("EMPLOYEE_COMMENT")
//    private String employeeComment;
//    
//    @Column("MANAGER_COMMENT")
//    private String managerComment;
//
//    @Column("approver_id")
//    private Integer approverId;
//    
//    @Column("delegate_id")
//    private Integer delegateId;
//
//    @Column("STATUS")
//    private Integer status;
//    
//    @Column("APPROVER_STATUS")
//    private Integer approverStatus;
//
//    @Column("FROM_DATE")
//    @JsonFormat(pattern = "yyyy-MM-dd")
//    private LocalDate fromDate;
//
//    @Column("TO_DATE")
//    @JsonFormat(pattern = "yyyy-MM-dd")
//    private LocalDate toDate;
//
//    @Column("USER_ID")
//    private Integer userId;
//
//    @Column("LEAVE_TYPE_ID")
//    private Integer leaveTypeId;
//    
//    @Column("no_of_days")
//	private Integer noOfDays;
//    
//    @JsonSerialize(using = MonoLeaveTypeSerializer.class)
//	@JsonDeserialize(using = MonoLeaveTypeDeserializer.class)
//    @Transient
//    private Mono<LeaveType> leaveType;
//    
//    @Transient
//    private String employeeName;
//    
//    @Transient
//    private LeaveStatus leaveStatus;
//    
//    @Transient
//    private ApproverStatus approverStatusEnum;
//    
//}