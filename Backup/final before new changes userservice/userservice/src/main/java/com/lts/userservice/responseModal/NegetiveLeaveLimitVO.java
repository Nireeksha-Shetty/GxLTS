package com.lts.userservice.responseModal;

import lombok.Data;

@Data
public class NegetiveLeaveLimitVO {
	
	private Integer id;

	private Integer fkLeaveId;
	
	private Integer fkRoleId;

	private Integer negativeAllowed;
	
}
