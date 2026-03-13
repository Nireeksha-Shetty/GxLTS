package com.galaxe.lts.holidayservice.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Table("LTS_HOLIDAY_BY_LOCATION")
public class HolidayLocation{

	@Id
	private Integer id;

	@Column("FK_OFFICE_LOC_MASTER_ID")
	private Integer locationId;

	@Column("FK_HOLIDAY_MASTER_ID")
	private Integer holidayId;

}
