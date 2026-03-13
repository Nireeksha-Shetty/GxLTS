package com.galaxe.lts.holidayservice.entity;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Table("LTS_HOLIDAY_MASTER")
public class Holiday extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("HOLIDAY_DATE")
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate holidayDate;

	@Column("HOLIDAY_DAY")
	private String holidayDay;

	@Column("HOLIDAY_NAME")
	private String holidayName;

	@Column("IS_OPTIONAL")
	private boolean isOptional;

	@Column("OPTIONAL_GROUP")
	private Integer optionalGroup;

	@Column("IS_ENABLED")
	private boolean isEnabled;
	
	

}
