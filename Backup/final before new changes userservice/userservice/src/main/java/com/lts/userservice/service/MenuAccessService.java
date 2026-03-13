package com.lts.userservice.service;

import java.util.List;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.MenuConfiguration;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.modal.MenuConfigurationVO;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.SubMenuVO;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface MenuAccessService {

	Mono<MenuVO> createMenu(MenuVO menuVO, String userName);

	Mono<MenuConfigurationVO> addRoleForMenu(MenuConfigurationVO menuConfigurationVO);

	Mono<MenuConfiguration> getMenuConfigurationByName(String menuName);

	Flux<MenuVO> getAllMenuDetails();


	Flux<MenuConfiguration> getAllMenuConfigDetails();


	Flux<SubMenuVO> getAllSubMenuDetails();

	Flux<MenuVO> getAllMenuByUserRole(String userRole);
	
}
