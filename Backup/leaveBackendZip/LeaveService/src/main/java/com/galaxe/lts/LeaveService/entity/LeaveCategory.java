package com.galaxe.lts.LeaveService.entity;
//package com.lts.LeaveService.domain;
//
//import java.util.List;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.annotation.Transient;
//import org.springframework.data.relational.core.mapping.Column;
//import org.springframework.data.relational.core.mapping.Table;
//
//import lombok.Data;
//
//@Data
//@Table("LEAVE_CATEGORY")
//public class LeaveCategory extends BaseEntity<String>{
//
//    @Id
//    private Integer id;
//
//    @Column("LEAVE_CATEGORY")
//    private String leaveCategory;
//    
//    @Column("LEAVE_CATEGORY_DESCRIPTION")
//    private String leaveCategoryDescription;
//
//    @Column("IS_ENABLED")
//    private boolean isEnabled;
//    
//    @Transient
//    private String message;
//
//}