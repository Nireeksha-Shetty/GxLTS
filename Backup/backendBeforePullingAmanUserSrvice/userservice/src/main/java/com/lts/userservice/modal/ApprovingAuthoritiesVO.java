package com.lts.userservice.modal;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@Data
public class ApprovingAuthoritiesVO {

	private Integer id;

	private Integer userId;

	private Integer managerId;

	private Integer departmentHeadId;
}
