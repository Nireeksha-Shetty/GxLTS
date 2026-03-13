package com.galaxe.lts.LeaveService.entity;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
@Table("LTS_LEAVE_HISTORY")
public class LeaveHistory extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("LEAVE_DESC")
	private String leaveDesc;

	@Column("FROM_DATE")
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;

	@Column("TO_DATE")
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;

	@Column("FK_USER_ID")
	private Integer userId;

	@Column("FK_LEAVE_ID")
	private Integer leaveId;

	@Column("NO_OF_DAYS")
	private Integer noOfDays;

}
