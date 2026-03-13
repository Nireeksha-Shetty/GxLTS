package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class LeaveStatusVO {

	@Id
	private Integer id;

	private Integer leaveId;
	
	private Integer approverId;
	
	private Integer userDelegationId;
	
	private Integer statusId;
	
	private Integer approverLevel;
	
	private String userComment;
	
	private String approverComment;
	
	private String approverName;
	
	private String status;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate modifiedDate;

}
