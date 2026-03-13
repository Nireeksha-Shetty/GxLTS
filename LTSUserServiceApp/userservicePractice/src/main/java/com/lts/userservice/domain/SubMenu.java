package com.lts.userservice.domain;

//import java.util.List;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.relational.core.mapping.Table;
//
//import com.fasterxml.jackson.annotation.JsonIgnore;
//
//import lombok.Data;
//
//@Data
//@Table(name = "SUB_MENU")
//public class SubMenu extends BaseEntity<String> {
//
//	@Id
////	@GeneratedValue(strategy = GenerationType.IDENTITY)
//	private Integer id;
//
//	private String subMenuName;
//
//	private String urlName;
//
//	private String subMenuDescription;
//
//	private boolean isEnabled;
//	
//	private String icon;
//
//	@ManyToOne(fetch = FetchType.EAGER)
//	@JsonIgnore
//	@JoinColumn(name = "FK_MENU_ID")
//	private Menu menu;
//
//	@ManyToMany
//	@JoinTable(name = "SUB_MENU_ROLE", joinColumns = @JoinColumn(name = "FK_SUB_MENU_ID", referencedColumnName = "id"), inverseJoinColumns = @JoinColumn(name = "FK_ROLE_ID", referencedColumnName = "id"))
//	private List<Role> subMenuRole;
//
//}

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

	@Column("subMenuName")
	private String subMenuName;

	@Column("urlName")
	private String urlName;

	@Column("subMenuDescription")
	private String subMenuDescription;

	private boolean isEnabled;

	private String icon;

	@Transient // Not persisted in the database, used for reactive relationship
	private Mono<Menu> menu;

	// Use Flux for many-to-many relationship
	@Transient // Not persisted in the database, used for reactive relationship
	private Flux<Role> subMenuRole;

	// Constructors, getters, and setters
}
