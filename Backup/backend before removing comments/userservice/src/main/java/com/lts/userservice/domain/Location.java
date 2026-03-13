package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Table("LOCATION")
@Data
public class Location {
	
	@Id
	private Integer id;

	@Column("location")
	private String location;

	@Column("is_Enabled")
	private boolean isEnabled;
}
