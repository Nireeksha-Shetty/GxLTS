package com.lts.userservice.service;

import java.util.List;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.SubMenuVO;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface MenuAccessService {

	Mono<MenuVO> createMenu(MenuVO menuVO, String userName);

	Flux<MenuVO> getAllMenuDetails();

	Flux<SubMenuVO> getAllSubMenuDetails();

	Flux<MenuVO> getAllMenuByUserRole(String userRole);
	
}
