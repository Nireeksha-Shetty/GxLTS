package com.galaxe.lts.modal;


import java.sql.Date;
import java.util.List;

import com.galaxe.lts.domain.Menu;
import com.galaxe.lts.domain.Role;

import lombok.Data;

@Data
public class SubMenuVO {

	private Integer id;
	private String subMenuName;
	private String urlName;
	private String subMenuDescription;
	private Integer isEnabled;
	private Menu menu;
	private String createdBy;
	private String lastModifiedBy;
	private Date creationDate;
	private Date lastModifiedDate;
	private String message;
	private List<Role> subMenuRole;
	private String icon;
}

