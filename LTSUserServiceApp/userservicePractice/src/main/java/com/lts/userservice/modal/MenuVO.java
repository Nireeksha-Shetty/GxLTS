package com.lts.userservice.modal;

import java.sql.Date;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.service.serviceImpl.FluxRoleDeserializer;
import com.lts.userservice.service.serviceImpl.FluxRoleSerializer;
import com.lts.userservice.service.serviceImpl.FluxSubMenuDeserializer;
import com.lts.userservice.service.serviceImpl.FluxSubMenuSerializer;

import lombok.Data;
import reactor.core.publisher.Flux;

@Data
public class MenuVO {

	private Integer id;

	private String menuName;

	
	@JsonSerialize(using = FluxSubMenuSerializer.class)
	@JsonDeserialize(using = FluxSubMenuDeserializer.class)
	private Flux<SubMenu> subMenu;

	private String urlName;

	private String menuDescription;

	private boolean isEnabled;

	private String icon;
	
//	@JsonSerialize(using = FluxRoleSerializer.class)
//	@JsonDeserialize(using = FluxRoleDeserializer.class)
//	private Flux<Role> menuRole;
	
	@JsonSerialize(using = FluxRoleSerializer.class)
	@JsonDeserialize(using = FluxRoleDeserializer.class)
	private Flux<Role> menuRole; // or Flux<RoleVO> if needed

	private String message;

}
