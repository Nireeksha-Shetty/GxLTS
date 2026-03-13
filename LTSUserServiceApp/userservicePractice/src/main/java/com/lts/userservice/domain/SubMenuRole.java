package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table(name = "SUB_MENU_ROLE")
public class SubMenuRole {

	@Column("FK_SUB_MENU_ID")
	 private Integer fkSubMenuId;
	
	@Column("FK_ROLE_ID")
	    private Integer fkRoleId;

}
