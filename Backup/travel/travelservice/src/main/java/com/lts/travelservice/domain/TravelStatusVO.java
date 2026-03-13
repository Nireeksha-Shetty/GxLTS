package com.lts.travelservice.domain;

import com.fasterxml.jackson.annotation.JsonFormat;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

import java.time.LocalDate;

@Data
public class TravelStatusVO {
	
	private Integer id;

	private Integer travelId;
	
	private Integer approverId;
	
	private Integer delegationId;
	
	private Integer statusId;
	
	private Integer approverLevel;
	
	private String userComment;
	
	private String approverComment;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate modifiedDate;

	private String approverName;

	private String status;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate  approvedDate;
}
