package com.lts.userservice.modal;

import lombok.Data;

@Data
public class ShiftTimeVO {
	private Integer id;
	private String startTime;
	private String endTime;
	private String shiftName;
}
