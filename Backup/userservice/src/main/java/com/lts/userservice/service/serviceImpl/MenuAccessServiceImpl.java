package com.lts.userservice.service.serviceImpl;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.repository.MenuRepository;
import com.lts.userservice.repository.SubMenuRepository;
import com.lts.userservice.service.MenuAccessService;
import com.lts.userservice.utils.mapper.CommonMapper;



@Service
public class MenuAccessServiceImpl  implements MenuAccessService{

	static final Logger log = LogManager.getLogger(MenuAccessServiceImpl.class);
	
	@Autowired
	MenuRepository menuRepository;
	
	@Autowired
	SubMenuRepository subMenuRepository;
	
	@Autowired
	CommonMapper commonMapper;
	
	/**
	 * Create new menu
	 */
	@Override
	public MenuVO createMenu(MenuVO menuVO, String userName) {
		log.debug("MenuAccessServiceImpl : createMenu Start");
		
		if (menuRepository.findByMenuName(menuVO.getMenuName()).size() == 0) {
			Menu menu = commonMapper.mapFromMenuVO(menuVO);
			menu.setCreatedBy(userName);
			menu.setLastModifiedBy(userName);
			menu.setCreationDate(new Date());
			menu.setLastModifiedDate(new Date());
			menu.setEnabled(true);
			menu.setMenuRole(menuVO.getMenuRole());
			menu.setSubMenu(menuVO.getSubMenu());
			menuRepository.save(menu);
			menuVO.setMessage("Menu created successfully");
		} else {
			menuVO.setMessage("Menu already exists");
		}
		
		log.debug("MenuAccessServiceImpl : createMenu End");		
		return menuVO;
	}
	
	/**
	 * Create new submenu
	 */
	@Override
	public SubMenuVO createSubMenu(SubMenuVO subMenuVO, String userName) {
		log.debug("MenuAccessServiceImpl : createSubMenu Start");
		
		if (subMenuRepository.findBySubMenuName(subMenuVO.getSubMenuName()).size() == 0) {
			SubMenu subMenu = commonMapper.mapFromSubMenuVO(subMenuVO);
			subMenu.setCreatedBy(userName);
			subMenu.setLastModifiedBy(userName);
			subMenu.setCreationDate(new Date());
			subMenu.setLastModifiedDate(new Date());
			subMenu.setEnabled(true);
			subMenu.setSubMenuRole(subMenuVO.getSubMenuRole());
			subMenuRepository.save(subMenu);
			subMenuVO.setMessage("Submenu created successfully");
		} else {
			subMenuVO.setMessage("Submenu already exists");
		}
		
		log.debug("MenuAccessServiceImpl : createSubMenu End");		
		return subMenuVO;
	}

	/**
	 * Get all menu details
	 */
	@Override
	public List<Menu> getAllMenuDetails() {
		log.debug("MenuAccessServiceImpl : getAllMenuDetails Start");
		
		List<Menu> menuList = menuRepository.findAll();
		Collections.sort(menuList, new Comparator<Menu>() {
			@Override
			public int compare(Menu menu1, Menu menu2) {
				return menu1.getId().compareTo(menu2.getId());
			}
		});

		log.debug("MenuAccessServiceImpl : getAllMenuDetails End");		
		return menuList;
	}

	/**
	 * Get all submenu details
	 */
	@Override
	public List<SubMenu> getAllSubMenuDetails() {	
		log.debug("MenuAccessServiceImpl : getAllSubMenuDetails Start");

		List<SubMenu> subMenuList = subMenuRepository.findAll();
		Collections.sort(subMenuList, new Comparator<SubMenu>() {
			@Override
			public int compare(SubMenu subMenu1, SubMenu subMenu2) {
				return subMenu1.getId().compareTo(subMenu2.getId());
			}
		});

		log.debug("MenuAccessServiceImpl : getAllSubMenuDetails End");
		return subMenuList;
	}

	/**
	 * Get all menu details based on user role
	 */
	@Override
	public List<MenuVO> getAllMenuByUserRole(String userRole) {
		log.debug("MenuAccessServiceImpl : getAllMenuByUserRole Start");
		
		List<Menu> menuList = menuRepository.findAll();
		List<MenuVO> filteredMenuList = menuList.stream().filter(Menu::isEnabled)
				.filter(menu -> menu.getMenuRole().stream().anyMatch(role -> role.getRoleName().equals(userRole)))
				.peek(menu -> {
					List<SubMenu> filteredSubMenu = menu.getSubMenu().stream().filter(SubMenu::isEnabled)
							.filter(subMenu -> subMenu.getSubMenuRole().stream()
									.anyMatch(role -> role.getRoleName().equals(userRole)))
							.sorted(Comparator.comparingInt(SubMenu::getId)).collect(Collectors.toList());
					menu.setSubMenu(filteredSubMenu);
				}).map(commonMapper::mapFromMenuBO).collect(Collectors.toList());
		
		log.debug("MenuAccessServiceImpl : getAllMenuByUserRole End");
		return filteredMenuList;
	}

@Override
	public List<SubMenuVO> createSubMenuList(List<SubMenuVO> subMenuVos, String userName) {
	    log.debug("MenuAccessServiceImpl : createSubMenuList Start");

	    List<SubMenuVO> result = new ArrayList<>();

	    for (SubMenuVO subMenuVO : subMenuVos) {
	        if (subMenuRepository.findBySubMenuName(subMenuVO.getSubMenuName()).isEmpty()) {
	            SubMenu subMenu = commonMapper.mapFromSubMenuVO(subMenuVO);
	            subMenu.setCreatedBy(userName);
	            subMenu.setLastModifiedBy(userName);
	            subMenu.setCreationDate(new Date());
	            subMenu.setLastModifiedDate(new Date());
	            subMenu.setEnabled(true);
	            subMenu.setSubMenuRole(subMenuVO.getSubMenuRole());
	            subMenuRepository.save(subMenu);
	            subMenuVO.setMessage("Submenu created successfully");
	            result.add(subMenuVO);
	        } else {
	            subMenuVO.setMessage("Submenu already exists");
	            result.add(subMenuVO);
	        }
	    }

	    log.debug("MenuAccessServiceImpl : createSubMenuList End");
	    return result;
	}

//	@Override
//	public List<MenuVO> getAllSubMenuByUserRole(String userRole) {
//		// TODO Auto-generated method stub
//		return null;
//	}

}

