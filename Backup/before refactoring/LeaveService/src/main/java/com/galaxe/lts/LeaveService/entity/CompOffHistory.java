package com.galaxe.lts.LeaveService.entity;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
@Table("LTS_COMP_OFF_HISTORY")
public class CompOffHistory extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("WORKED_HOURS")
	private Integer workedHours;
	
	@Column("WORKED_ON")
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate workedOn;
	
	@Column("COMP_OFF_DESCRIPTION")
	private String compOffDescription;	
	
	@Column("FK_USER_ID")
	private Integer userId;

}
