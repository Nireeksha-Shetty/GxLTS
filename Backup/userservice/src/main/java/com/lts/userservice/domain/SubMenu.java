package com.lts.userservice.domain;



import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "SUB_MENU")
public class SubMenu extends BaseEntity<String> {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String subMenuName;

	private String urlName;

	private String subMenuDescription;

	private boolean isEnabled;
	
	private String icon;

	@ManyToOne(fetch = FetchType.EAGER)
	@JsonIgnore
	@JoinColumn(name = "FK_MENU_ID")
	private Menu menu;

	@ManyToMany
	@JoinTable(name = "SUB_MENU_ROLE", joinColumns = @JoinColumn(name = "FK_SUB_MENU_ID", referencedColumnName = "id"), inverseJoinColumns = @JoinColumn(name = "FK_ROLE_ID", referencedColumnName = "id"))
	private List<Role> subMenuRole;

}
