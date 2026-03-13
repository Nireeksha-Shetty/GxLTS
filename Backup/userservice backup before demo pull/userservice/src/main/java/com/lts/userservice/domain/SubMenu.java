package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

import org.springframework.data.annotation.Transient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Table("SUB_MENU")
@Data
public class SubMenu {

	@Id
	private Integer id;

	@Column("SUB_MENU_NAME")
	private String subMenuName;

	@Column("URL_NAME")
	private String urlName;

	@Column("SUB_MENU_DESCRIPTION")
	private String subMenuDescription;

	@Column("IS_ENABLED")
	private boolean isEnabled;

	@Column("ICON")
	private String icon;

	@Column("menu_id")
	private Integer menuId;
	
	@Transient
	private Mono<Menu> menu;

	@Transient 
	private Flux<Role> subMenuRole;

}
