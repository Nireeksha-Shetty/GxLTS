package com.lts.userservice.domain;
//

//
//import java.util.List;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.relational.core.mapping.Table;
//
//
//
//import com.fasterxml.jackson.annotation.JsonIgnore;
//
//
//import lombok.Data;
//
//@Data
//@Table(name = "MENU")
//public class Menu extends BaseEntity<String> {
//
//	@Id
//	private Integer id;
//
//	private String menuName;
//
//	@OneToMany(mappedBy = "menu")
//	private List<SubMenu> subMenu;
//
//	private String urlName;
//
//	private String menuDescription;
//
//	private boolean isEnabled;
//
//	private String icon;
//
//	@ManyToMany
//	@JoinTable(name = "MENU_ROLE", joinColumns = @JoinColumn(name = "FK_MENU_ID", referencedColumnName = "id"), inverseJoinColumns = @JoinColumn(name = "FK_ROLE_ID", referencedColumnName = "id"))
//	private List<Role> menuRole;
//}
//
//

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

	// Use Flux for one-to-many relationship
	@Transient // Not persisted in the database, used for reactive relationship
	private Flux<SubMenu> subMenu;

	@Column("URL_NAME")
	private String urlName;

	@Column("MENU_DESCRIPTION")
	private String menuDescription;

	@Column("IS_ENABLED")
	private boolean isEnabled;

	@Column("ICON")
	private String icon;

	// Use Flux for many-to-many relationship
	@Transient // Not persisted in the database, used for reactive relationship
	private Flux<Role> menuRole;

	// Constructors, getters, and setters
}
