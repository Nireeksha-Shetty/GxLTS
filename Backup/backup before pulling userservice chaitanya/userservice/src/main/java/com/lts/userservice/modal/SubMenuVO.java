package com.lts.userservice.modal;

import java.sql.Date;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.service.serviceImpl.FluxRoleDeserializer;
import com.lts.userservice.service.serviceImpl.FluxRoleSerializer;

import lombok.Data;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Data
public class SubMenuVO {

	private Integer id;

	private String subMenuName;

	private String urlName;

	private String subMenuDescription;

	private boolean isEnabled;

	private String icon;
	
	private Integer menuId;

	private Mono<Menu> menu;

	@JsonSerialize(using = FluxRoleSerializer.class)
	@JsonDeserialize(using = FluxRoleDeserializer.class)
	private Flux<Role> subMenuRole;

	private String message;

}
