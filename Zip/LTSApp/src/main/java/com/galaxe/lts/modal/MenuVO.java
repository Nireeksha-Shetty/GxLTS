package com.galaxe.lts.modal;

import java.sql.Date;
import java.util.List;

import com.galaxe.lts.domain.SubMenu;
import com.galaxe.lts.domain.Role;

import lombok.Data;

@Data
public class MenuVO {

	private Integer id;
	private String menuName;
	private String subMenuName;
	private List<SubMenu> subMenu;
	private String urlName;
	private String menuDescription;
	private boolean isEnabled;
	private String createdBy;
	private String lastModifiedBy;
	private Date creationDate;
	private Date lastModifiedDate;
	private List<Role> menuRole;
	private String message;
	private String icon;
}

