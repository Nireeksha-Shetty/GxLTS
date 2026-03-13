package com.lts.userservice.modal;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.SubMenu;

import lombok.Data;
import reactor.core.publisher.Flux;

@Data
public class RoleVO {

	private Integer id;

	private String roleName;

	private Flux<Menu> menus;

	private Flux<SubMenu> subMenus;

	private String message;
}
