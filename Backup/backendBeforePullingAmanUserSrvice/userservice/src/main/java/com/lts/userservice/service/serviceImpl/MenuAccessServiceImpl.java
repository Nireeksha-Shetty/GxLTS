package com.lts.userservice.service.serviceImpl;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.Response;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.domain.SubMenuRole;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.repository.MenuRepository;
import com.lts.userservice.repository.MenuRoleRepository;
import com.lts.userservice.repository.RoleRepository;
import com.lts.userservice.repository.SubMenuRepository;
import com.lts.userservice.repository.SubMenuRoleRepository;
import com.lts.userservice.service.MenuAccessService;
import com.lts.userservice.utils.mapper.CommonMapper;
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
	SubMenuRoleRepository subMenuRoleRepository;

	@Autowired
	CommonMapper commonMapper;

	public Mono<MenuVO> createMenu(MenuVO menuVO, String userName) {
		return menuRepository.findByMenuName(menuVO.getMenuName()).collectList().flatMap(existingMenus -> {
			if (existingMenus.isEmpty()) {
				Menu menu = commonMapper.mapFromMenuVO(menuVO);
				menu.setEnabled(true);
				return saveMenuWithRoles(menu, menuVO.getMenuRole()).map(savedMenu -> {
					MenuVO createdMenuVO = commonMapper.mapToMenuVO(savedMenu);
					createdMenuVO.setMessage("Menu created successfully");
					return createdMenuVO;
				});
			} else {
				menuVO.setMessage("Menu already exists");
				return Mono.just(menuVO);
			}
		});
	}

	private Mono<Menu> saveMenuWithRoles(Menu menu, Flux<Role> roleVOList) {
		return menuRepository.save(menu).flatMap(savedMenu -> {
			return roleVOList.flatMap(roleVO -> {
				MenuRole menuRole = new MenuRole(savedMenu.getId(), roleVO.getId());
				return menuRoleRepository.save(menuRole);
			}).collectList().map(roleRoles -> savedMenu);
		});
	}

	public Flux<MenuVO> getAllMenuDetails() {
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

	public Flux<SubMenuVO> getAllSubMenuDetails() {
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
	    return roleRepository.findByRoleName(userRole)
	            .flatMapMany(role -> {
	                Flux<MenuRole> menuRoles = menuRoleRepository.findByFkRoleId(role.getId());
	                menuRoles = menuRoles.doOnNext(menuRole -> {
	                    System.out.println("MenuRole: " + menuRole);
	                });
	                return menuRoles.flatMap(menuRole -> menuRepository.findById(menuRole.getFkMenuId()))
	                        .flatMap(menu -> {
	                            Flux<SubMenuRole> subMenuRoles = subMenuRoleRepository.findByFkRoleId(role.getId());

	                            return subMenuRoles
	                                    .flatMap(subMenuRole -> subMenuRepository.findById(subMenuRole.getFkSubMenuId()))
	                                    .doOnNext(a -> {
	                                        System.out.println("SubMenu List: " + a);
	                                    })
	                                    .filter(subMenu -> subMenu.getMenuId().equals(menu.getId()))
	                                    .collectList()
	                                    .doOnNext(subMenuList -> {
	                                        System.out.println("SubMenu List: " + subMenuList);
	                                    })
	                                    .map(subMenuList -> {
	                                        menu.setSubMenu(Flux.fromIterable(subMenuList));
	                                        System.out.println("SubMenu List: " + subMenuList);
	                                        MenuVO menuVO = commonMapper.mapToMenuVO(menu);
	                                        return menuVO;
	                                    });
	                        });
	            })
	            .collectSortedList((menuVO1, menuVO2) -> menuVO1.getId().compareTo(menuVO2.getId()))
	            .flatMapMany(Flux::fromIterable);
	}

}
