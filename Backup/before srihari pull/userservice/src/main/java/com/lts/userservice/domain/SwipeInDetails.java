package com.lts.userservice.domain;

import java.time.LocalDate;
import java.time.LocalTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table(name = "SWIPE_IN_DETAILS")
public class SwipeInDetails {
	
	@Id
	private Integer id;
	
	@Column("user_id")
	private Integer userId;

	@Column("swipe_date")
	private LocalDate swipeDate;
	 
	@Column("total_in_time_hours")
	private LocalTime totalInTimeHours;

}
