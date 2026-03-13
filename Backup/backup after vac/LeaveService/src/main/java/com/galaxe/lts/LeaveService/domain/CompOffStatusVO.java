package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class CompOffStatusVO {

	private Integer id;

	private Integer compOffId;
	
	private Integer approverId;
	
	private Integer userDelegationId;
	
	private Integer statusId;
	
	private Integer approverLevel;
	
	private String userComment;
	
	private String approverComment;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate modifiedDate;
	
	private String status;
	
	private String approverName;
	
}
