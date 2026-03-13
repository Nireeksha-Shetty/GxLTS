package com.lts.userservice.domain;

import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;


@Data
@Table(name = "USER_ROLE")
public class UserRole {

	@Column("FK_USER_ID")
	 private Integer fkUserId;
	
	@Column("FK_ROLE_ID")
	 private Integer fkRoleId;

}
