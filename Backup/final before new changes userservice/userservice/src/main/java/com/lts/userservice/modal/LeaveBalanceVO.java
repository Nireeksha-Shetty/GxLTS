package com.lts.userservice.modal;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.enums.DisplayModes;

import lombok.Data;
import reactor.core.publisher.Mono;

@Data
public class LeaveBalanceVO {

	private Integer id;

	private Integer userId;

	private Integer leaveTypeId;
	
	private String leaveType;

	private Integer balance;
	
	private Integer leaveAllocated;
	
	private String remarks;

}
