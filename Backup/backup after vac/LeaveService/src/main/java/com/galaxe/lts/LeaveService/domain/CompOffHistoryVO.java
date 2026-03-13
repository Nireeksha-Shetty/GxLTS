package com.galaxe.lts.LeaveService.domain;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class CompOffHistoryVO {

	private Integer id;

	private Integer workedHours;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate workedOn;
	
	private String compOffDescription;	
	
	private Integer userId;
	
	private String message;	
	
	private List<Integer> managerId;
	
	private List<Integer> accountHeadId;
	
	private List<Integer> indiaHeadId;
	
	private List<Integer> hrHeadId;
	
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate registeredOn;

}
