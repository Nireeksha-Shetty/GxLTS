package com.lts.userservice.service.serviceImpl;

import com.lts.userservice.UserServiceApplication;
import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.Response;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.domain.SubMenuRole;
import com.lts.userservice.domain.*;
import com.lts.userservice.modal.MenuConfigurationVO;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.repository.*;
import com.lts.userservice.service.MenuAccessService;
import com.lts.userservice.utils.mapper.CommonMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.ExceptionHandler;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.nio.file.FileAlreadyExistsException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MenuAccessServiceImpl implements MenuAccessService {

	@Autowired
	MenuRepository menuRepository;

	@Autowired
	SubMenuRepository subMenuRepository;

	@Autowired
	RoleRepository roleRepository;

	@Autowired
	MenuRoleRepository menuRoleRepository;

	@Autowired
	MenuConfigRepository menuConfigurationRepository;

	@Autowired
	SubMenuRoleRepository subMenuRoleRepository;

	@Autowired
	CommonMapper commonMapper;

	private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

	public Mono<MenuVO> createMenu(MenuVO menuVO, String userName) {
		LOGGER.info("MenuAccessServiceImpl : createMenu() Started");
		return menuRepository.findByMenuName(menuVO.getMenuName()).collectList().flatMap(existingMenus -> {
			if (existingMenus.isEmpty()) {
				Menu menu = commonMapper.mapFromMenuVO(menuVO);
				menu.setEnabled(true);
				return saveMenuWithRoles(menu, menuVO.getMenuRole()).map(savedMenu -> {
					MenuVO createdMenuVO = commonMapper.mapToMenuVO(savedMenu);
					createdMenuVO.setMessage("Menu created successfully");
					LOGGER.info("Created Menu : " + createdMenuVO);
					return createdMenuVO;
				});
			} else {
				menuVO.setMessage("Menu already exists");
				LOGGER.info("Existing Menu : " + menuVO);
				return Mono.just(menuVO);
			}
		});
	}

	@Override
	public Mono<MenuConfigurationVO> addRoleForMenu(MenuConfigurationVO menuVO) {
		return menuConfigurationRepository.findByMenuName(menuVO.getMenuName())
				.flatMap(menuConfiguration -> {
							menuConfiguration.setHr(menuVO.getHr());
							menuConfiguration.setManager(menuVO.getManager());
							menuConfiguration.setIndia_head(menuVO.getIndia_head());
							menuConfiguration.setAccount_head(menuVO.getAccount_head());
							return menuConfigurationRepository.save(menuConfiguration).flatMap(menuConfigurationNew -> {
								Mono<MenuConfigurationVO> mapMenuConfigurationToVO = null;
								mapMenuConfigurationToVO = Mono.just(commonMapper.mapMenuConfigurationToVO(menuConfigurationNew));
								return mapMenuConfigurationToVO;
							});
						});
	}


	@Override
	public Mono<MenuConfiguration> getMenuConfigurationByName(String menuName) {
		Mono<MenuConfiguration> menuConfigurationMono=menuConfigurationRepository.findByMenuName(menuName);
		return menuConfigurationMono;
	}

	private Mono<Menu> saveMenuWithRoles(Menu menu, Flux<Role> roleVOList) {
		LOGGER.info("MenuAccessServiceImpl : saveMenuWithRoles() Started");
		return menuRepository.save(menu).flatMap(savedMenu -> {
			return roleVOList.flatMap(roleVO -> {
				MenuRole menuRole = new MenuRole(savedMenu.getId(), roleVO.getId());
				return menuRoleRepository.save(menuRole);
			}).collectList().map(roleRoles -> savedMenu);
		});
	}

	public Flux<MenuVO> getAllMenuDetails() {
		LOGGER.info("MenuAccessServiceImpl : getAllMenuDetails() Started");
		return menuRepository.findAll().flatMap(menu -> {
			Flux<MenuRole> menuRoles = menuRoleRepository.findByFkMenuId(menu.getId());
			Flux<Role> roles = menuRoles.flatMap(menuRole -> roleRepository.findById(menuRole.getFkRoleId()));
			return roles.collectList().map(roleList -> {
				menu.setMenuRole(Flux.fromIterable(roleList));
				MenuVO menuVO = commonMapper.mapToMenuVO(menu);
				return menuVO;
			});
		});
	}

	@Override
	public Flux<MenuConfiguration> getAllMenuConfigDetails() {
		LOGGER.info("MenuAccessServiceImpl : getAllMenuDetails() Started");
		Flux<MenuConfiguration> all=menuConfigurationRepository.findAll();
		return all;
}


	public Flux<SubMenuVO> getAllSubMenuDetails() {
		LOGGER.info("MenuAccessServiceImpl : getAllSubMenuDetails() Started");
		return subMenuRepository.findAll().flatMap(subMenu -> {
			Flux<SubMenuRole> menuRoles = subMenuRoleRepository.findByFkSubMenuId(subMenu.getId());
			Flux<Role> roles = menuRoles.flatMap(menuRole -> roleRepository.findById(menuRole.getFkRoleId()));

			return roles.collectList().map(roleList -> {
				subMenu.setSubMenuRole(Flux.fromIterable(roleList));
				SubMenuVO subMenuVO = commonMapper.mapToSubMenuVO(subMenu);
				return subMenuVO;
			});
		});
	}

	@Override
	public Flux<MenuVO> getAllMenuByUserRole(String userRole) {
		LOGGER.info("MenuAccessServiceImpl : getAllMenuByUserRole() Started");
		return roleRepository.findByRoleName(userRole).flatMapMany(role -> {
					Flux<MenuRole> menuRoles = menuRoleRepository.findByFkRoleId(role.getId());
					return menuRoles.flatMap(menuRole -> menuRepository.findById(menuRole.getFkMenuId())).flatMap(menu -> {
						Flux<SubMenuRole> subMenuRoles = subMenuRoleRepository.findByFkRoleId(role.getId());

						return subMenuRoles.flatMap(subMenuRole -> subMenuRepository.findById(subMenuRole.getFkSubMenuId()))
								.filter(subMenu -> subMenu.getMenuId().equals(menu.getId())).collectList().map(subMenuList -> {
									List<SubMenu> sortedSubMenuList = subMenuList.stream()
											.sorted(Comparator.comparing(SubMenu::getId)).collect(Collectors.toList());
									menu.setSubMenu(Flux.fromIterable(sortedSubMenuList));
									MenuVO menuVO = commonMapper.mapToMenuVO(menu);
									return menuVO;
								});
					});
				}).collectSortedList((menuVO1, menuVO2) -> menuVO1.getMenuOrder().compareTo(menuVO2.getMenuOrder()))
				.flatMapMany(Flux::fromIterable);
	}

}
