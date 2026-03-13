package com.lts.travelservice.responseModal;

import java.time.LocalDate;

import lombok.Data;
@Data
public class HolidayVO {
	private Integer id;
	private String holidayReason;
	private LocalDate holidayDate;
	private boolean isEnabled;
	private String message;
}
