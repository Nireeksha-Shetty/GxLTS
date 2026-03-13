package com.lts.userservice.domain;


import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "MENU_ROLE")
public class MenuRole {


	@Column("FK_MENU_ID")
	 private Integer fkMenuId;
	
	@Column("FK_ROLE_ID")
	    private Integer fkRoleId;

}