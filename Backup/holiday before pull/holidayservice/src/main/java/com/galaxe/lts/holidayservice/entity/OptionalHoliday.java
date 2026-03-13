package com.galaxe.lts.holidayservice.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_USER_OPTIONAL_HOLIDAY")
public class OptionalHoliday{

	@Id
	private Integer id;

	@Column("FK_USER_ID")
	private Integer userId;
	
	@Column("FK_HOLIDAY_MASTER_ID")
	private Integer holidayId;

}
