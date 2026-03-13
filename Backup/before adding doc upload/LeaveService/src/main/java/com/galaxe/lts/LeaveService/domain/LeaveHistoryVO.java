package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;
import com.galaxe.lts.LeaveService.serviceImpl.LeaveStatusFluxDeserializer;
import com.galaxe.lts.LeaveService.serviceImpl.LeaveStatusFluxSerializer;

import lombok.Data;
import reactor.core.publisher.Flux;

@Data
public class LeaveHistoryVO {

	private Integer id;

	private String leaveDesc;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;

	private Integer userId;

	private Integer leaveId;

	private Integer noOfDays;
	
	private boolean isFinal;

	private String message;
	
	private Integer approverId;
	
	private String userComment;
	
	private String approverComment;
	
	private String leaveSubCategory;
	
	private String username;
	
	private String approverName;
	
	private String leaveStatus;
	
	private String empCode;
	
	private List<Integer> managerId;
	
	private List<Integer> accountHeadId;
	
	private List<Integer> indiaHeadId;
	
	private List<Integer> hrHeadId;
	
	@JsonSerialize(using = LeaveStatusFluxSerializer.class)
	@JsonDeserialize(using = LeaveStatusFluxDeserializer.class)
	private Flux<LeaveStatusVO> leaveStatusFlux;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate appliedDate;
	
	private Integer cycleId;

}
