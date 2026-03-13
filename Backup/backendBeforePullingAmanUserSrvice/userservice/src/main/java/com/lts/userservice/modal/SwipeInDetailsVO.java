package com.lts.userservice.modal;

import java.time.LocalDate;
import java.time.LocalTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class SwipeInDetailsVO {

	private Integer id;

	private LocalDate swipe_date;

	private LocalTime total_in_time_hours;
	
}
