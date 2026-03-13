package com.lts.travelservice.entity;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
@Table(name = "LTS_TRAVEL_STATUS")
public class TravelStatus extends BaseEntity<String>{

	@Id
	private Integer id;

	@Column("FK_TRAVEL_HIS_ID")
	private Integer travelId;
	
	@Column("FK_USER_APPROVER_ID")
	private Integer approverId;
	
	@Column("FK_USER_DELEGATION_ID")
	private Integer delegationId;
	
	@Column("FK_STATUS_ID")
	private Integer statusId;
	
	@Column("APPROVED_LEVEL")
	private Integer approverLevel;
	
	@Column("USER_COMMENT")
	private String userComment;
	
	@Column("APPROVER_COMMENT")
	private String approverComment;
}
