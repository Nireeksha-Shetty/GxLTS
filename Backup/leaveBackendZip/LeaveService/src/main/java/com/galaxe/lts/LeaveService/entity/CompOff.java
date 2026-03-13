package com.galaxe.lts.LeaveService.entity;
//package com.lts.LeaveService.domain;
//
//import java.sql.Date;
//import java.time.LocalDate;
//import java.time.LocalTime;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.annotation.Transient;
//import org.springframework.data.relational.core.mapping.Column;
//import org.springframework.data.relational.core.mapping.Table;
//
//import com.fasterxml.jackson.annotation.JsonFormat;
//import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
//import com.fasterxml.jackson.databind.annotation.JsonSerialize;
//import com.lts.LeaveService.enums.CompOffStatus;
//import com.lts.LeaveService.enums.LeaveStatus;
//import com.lts.LeaveService.serviceImpl.MonoLeaveTypeDeserializer;
//import com.lts.LeaveService.serviceImpl.MonoLeaveTypeSerializer;
//
//import lombok.Data;
//import reactor.core.publisher.Mono;
//
//@Data
//@Table("COMP_OFF")
//public class CompOff {
//
//    @Id
//    private Integer id;
//    
//    @Column("WORKED_HOURS")
//	private LocalTime workedHours;
//	 
//	@Column("WORKED_ON")
//	private LocalDate workedOn;
//
//	@Column("REGISTERED_ON")
//	private LocalDate registeredOn;
//	
//    @Column("STATUS")
//    private Integer status;
//    
//    @Column("COMP_OFF_DESCRIPTION")
//    private String compOffDescription;
//    
//    @Column("MANAGER_COMMENT")
//    private String managerComment;
//    
//    @Column("FK_USER_ID")
//    private Integer userId;
//
//    @Column("FK_approver_id")
//    private Integer approverId;
//    
//    @Transient
//    private String username;
//    
//    @Transient
//    private CompOffStatus compOffStatus;
//}