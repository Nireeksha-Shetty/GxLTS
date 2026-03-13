package com.galaxe.lts.LeaveService.domain;

import lombok.AllArgsConstructor;
import lombok.Data;

@AllArgsConstructor
@Data
public class PendingApprovalsVO {

	private String serviceName;
	
	private Integer pendingApprovalsCount;
}
