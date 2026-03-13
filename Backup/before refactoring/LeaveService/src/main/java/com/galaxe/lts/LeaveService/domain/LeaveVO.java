package com.galaxe.lts.LeaveService.domain;
//package com.lts.LeaveService.modal;
//
//import java.sql.Date;
//import java.time.LocalDate;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.annotation.Transient;
//import org.springframework.data.relational.core.mapping.Column;
//import org.springframework.data.relational.core.mapping.Table;
//
//import com.lts.LeaveService.domain.LeaveType;
//import com.lts.LeaveService.enums.ApproverStatus;
//import com.lts.LeaveService.enums.LeaveStatus;
//import com.lts.LeaveService.serviceImpl.MonoLeaveTypeDeserializer;
//import com.lts.LeaveService.serviceImpl.MonoLeaveTypeSerializer;
//import com.fasterxml.jackson.annotation.JsonFormat;
//import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
//import com.fasterxml.jackson.databind.annotation.JsonSerialize;
//
//import lombok.Data;
//import reactor.core.publisher.Mono;
//
//@Data
//public class LeaveVO {
//
//    private Integer id;
//
//    private String leaveDescription;
//    
//    private String employeeComment;
//    
//    private String managerComment;
//
//    private Integer approverId;
//    
//    private Integer delegateId;
//    
//    private String approverName;
//    
//    private Integer approverStatus;
//    
//    private Integer noOfDays;
//
//    private Integer status;
//    
//    private LeaveStatus LeaveStatus;
//    
//    private ApproverStatus approverStatusEnum;
//    
//    private String username;
//    
//    private String employeeName;
//    
//    private String message;
//    
//    private Integer managerId;
//	private Integer accountHeadId;
//	private Integer hrHeadId;
//	private Integer indiaHeadId;
//
//    @JsonFormat(pattern = "yyyy-MM-dd")
//    private LocalDate fromDate;
//
//    @JsonFormat(pattern = "yyyy-MM-dd")
//    private LocalDate toDate;
//
//    private Integer userId;
//
//    private Integer leaveTypeId;
//    
//    @JsonSerialize(using = MonoLeaveTypeSerializer.class)
//  	@JsonDeserialize(using = MonoLeaveTypeDeserializer.class)
//    private Mono<LeaveType> leaveType;
//}