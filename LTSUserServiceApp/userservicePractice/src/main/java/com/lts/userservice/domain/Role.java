package com.lts.userservice.domain;

//import org.springframework.data.annotation.Id;
//import org.springframework.data.relational.core.mapping.Table;
//
//import lombok.AllArgsConstructor;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//@Data
//@Table(name = "ROLE")
//@AllArgsConstructor
//@NoArgsConstructor
//public class Role {
//
//	@Id
////	@GeneratedValue(strategy = GenerationType.IDENTITY)
//	private Integer id;
//
//	private String roleName;
//
//}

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

	// Use Flux for many-to-many relationship with Menu
	@Transient // Not persisted in the database, used for reactive relationship
	private Flux<Menu> menus;

	// Use Flux for many-to-many relationship with SubMenu
	@Transient // Not persisted in the database, used for reactive relationship
	private Flux<SubMenu> subMenus;

	// Constructors, getters, and setters
}
