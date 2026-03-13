package com.lts.userservice.service;

import java.util.List;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.SubMenuVO;



public interface MenuAccessService {

	MenuVO createMenu(MenuVO menuVO, String userName);

	SubMenuVO createSubMenu(SubMenuVO subMenuVo, String userName);

	List<Menu> getAllMenuDetails();

	List<SubMenu> getAllSubMenuDetails();

	List<MenuVO> getAllMenuByUserRole(String userRole);
	
	List<SubMenuVO> createSubMenuList(List<SubMenuVO> subMenuVo, String userName);

//	List<MenuVO> getAllSubMenuByUserRole(String userRole);
}
