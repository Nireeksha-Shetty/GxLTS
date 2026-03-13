package com.galaxe.lts.LeaveService.responseModal;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class HolidayVO {
	private Integer id;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate holidayDate;

	private String holidayDay;
	
}
