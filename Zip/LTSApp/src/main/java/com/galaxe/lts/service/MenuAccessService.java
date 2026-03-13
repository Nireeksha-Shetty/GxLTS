package com.galaxe.lts.service;

import java.util.List;

import com.galaxe.lts.domain.Menu;
import com.galaxe.lts.domain.SubMenu;
import com.galaxe.lts.modal.MenuVO;
import com.galaxe.lts.modal.SubMenuVO;

public interface MenuAccessService {

	MenuVO createMenu(MenuVO menuVO, String userName);

	SubMenuVO createSubMenu(SubMenuVO subMenuVo, String userName);

	List<Menu> getAllMenuDetails();

	List<SubMenu> getAllSubMenuDetails();

	List<MenuVO> getAllMenuByUserRole(String userRole);
	
//	List<MenuVO> getAllSubMenuByUserRole(String userRole);
}
