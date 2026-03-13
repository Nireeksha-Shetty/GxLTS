package com.lts.userservice.modal;


import java.sql.Date;
import java.util.List;

import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;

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
