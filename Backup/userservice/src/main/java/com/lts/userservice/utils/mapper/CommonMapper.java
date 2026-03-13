package com.lts.userservice.utils.mapper;

import org.mapstruct.Mapper;

import com.lts.userservice.domain.DisplayMode;
import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.modal.DisplayModeVO;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.modal.UserVO;

@Mapper(componentModel = "spring")
public interface CommonMapper {

	Menu mapFromMenuVO(MenuVO menuVO);

	SubMenu mapFromSubMenuVO(SubMenuVO subMenuVO);
	
	MenuVO mapFromMenuBO(Menu menu);

	DisplayModeVO mapFromDisplayModeBO(DisplayMode displayMode);

	DisplayMode mapFromDisplayModeVO(DisplayModeVO displayModeVO);

	UserProfile mapUserFromVO(UserVO userVO);

	

}
