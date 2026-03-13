package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.lts.userservice.enums.DisplayModes;

import lombok.Data;
import reactor.core.publisher.Mono;

@Table("APPROVING_AUTHORITIES")
@Data
public class ApprovingAuthorities {
	
	@Id
	private Integer id;

	@Column("user_id")
	private Integer userId;

	@Column("manager_id")
	private Integer managerId;

	@Column("department_head_id")
	private Integer departmentHeadId;

}
