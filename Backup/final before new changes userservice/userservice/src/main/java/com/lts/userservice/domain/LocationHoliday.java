package com.lts.userservice.domain;

import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Table("LOCATION_HOLIDAY")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class LocationHoliday {
	
	@Column("fk_location_id")
	private Integer fkLocationId;
	
	@Column("fk_holiday_id")
	private Integer fkHolidayId;
	
	@Column("is_enabled")
	private boolean isEnabled;

}
