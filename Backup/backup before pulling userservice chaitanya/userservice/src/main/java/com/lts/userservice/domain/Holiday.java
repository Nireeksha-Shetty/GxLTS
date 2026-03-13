package com.lts.userservice.domain;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Table("HOLIDAY")
@Data
public class Holiday {

	@Id
	private Integer id;
	
	@Column("holiday_reason")
	private String holidayReason;
	
	@Column("holiday_date")
	private LocalDate holidayDate;
	
	@Column("is_Enabled")
	private boolean isEnabled;
}
