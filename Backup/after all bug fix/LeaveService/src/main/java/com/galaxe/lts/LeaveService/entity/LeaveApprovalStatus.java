package com.galaxe.lts.LeaveService.entity;
//package com.lts.LeaveService.domain;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.relational.core.mapping.Column;
//import org.springframework.data.relational.core.mapping.Table;
//
//import lombok.Data;
//
//@Table("LTS_LEAVE_STATUS")
//@Data
//public class LeaveApprovalStatus extends BaseEntity<String> {
//
//	@Id
//	private Integer id;
//	
//	@Column("fk_leave_id")
//	private Integer fkLeaveId;
//	
//	@Column("fk_manager_id")
//	private Integer fkManagerId;
//
//	@Column("fk_account_head_id")
//	private Integer fkAccountHeadId;
//	
//	@Column("fk_hr_head_id")
//	private Integer fkHrHeadId;
//	
//	@Column("fk_india_head_id")
//	private Integer fkIndiaHeadId;
//	
//	@Column("manager_status")
//	private Integer managerStatus;
//	
//	@Column("account_head_status")
//	private Integer accountHeadStatus;
//	
//	@Column("hr_head_status")
//	private Integer hrHeadStatus;
//	
//	@Column("india_head_status")
//	private Integer indiaHeadStatus;
//	
//	@Column("user_comment")
//	private String userComment;
//	
//	@Column("manager_comment")
//	private String managerComment;
//	
//	@Column("account_head_comment")
//	private String accountHeadComment;
//	
//	@Column("hr_comment")
//	private String hrComment;
//	
//	@Column("india_head_comment")
//	private String indiaHeadComment;
//	
//}
