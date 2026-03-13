package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.lts.userservice.modal.RoleVO;

import lombok.Data;

import org.springframework.data.annotation.Transient;
import reactor.core.publisher.Flux;

@Table("MENU")
@Data
public class Menu {

	@Id
	private Integer id;

	@Column("MENU_NAME")
	private String menuName;
	
	@Column("MENU_ORDER")
	private Integer menuOrder;

	@Transient 
	private Flux<SubMenu> subMenu;

	@Column("URL_NAME")
	private String urlName;

	@Column("MENU_DESCRIPTION")
	private String menuDescription;

	@Column("IS_ENABLED")
	private boolean isEnabled;

	@Column("ICON")
	private String icon;

	@Transient
	private Flux<Role> menuRole;

}
