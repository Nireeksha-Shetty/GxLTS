package com.galaxe.lts.LeaveService.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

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
	
}
