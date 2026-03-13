package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("SHIFT_TIME")
public class ShiftTime {

	@Id
	private Integer id;
	
	@Column("start_time")
	private String startTime;
	
	@Column("end_time")
	private String endTime;
	
	@Column("shift_name")
	private String shiftName;
}
