package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;
import reactor.core.publisher.Flux;

@Table("ROLE")
@Data
public class Role {

	@Id
	private Integer id;

	@Column("ROLE_NAME")
	private String roleName;

	@Transient 
	private Flux<Menu> menus;

	@Transient 
	private Flux<SubMenu> subMenus;

}
