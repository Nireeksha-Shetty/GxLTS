package com.galaxe.common.utils.mapper;

import java.util.List;

import org.mapstruct.Mapper;

import com.galaxe.lts.domain.Leave;
import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.Menu;
import com.galaxe.lts.domain.SubMenu;
import com.galaxe.lts.domain.User;
import com.galaxe.lts.domain.Role;
import com.galaxe.lts.modal.LeaveCategoryVO;
import com.galaxe.lts.modal.LeaveTypeVO;
import com.galaxe.lts.modal.LeaveVO;
import com.galaxe.lts.modal.MenuVO;
import com.galaxe.lts.modal.SubMenuVO;
import com.galaxe.lts.modal.UserVO;
import com.galaxe.lts.modal.RoleVO;


@Mapper(componentModel = "spring")
public interface CommonMapper {
	
	RoleVO mapFromBO(Role userRole);

	Menu mapFromMenuVO(MenuVO menuVO);
	
	MenuVO mapFromMenuBO(Menu menu);

	SubMenu mapFromSubMenuVO(SubMenuVO subMenuVO);

	List<RoleVO> mapRoleListFromBO(List<Role> userRole);

	LeaveCategory mapFromLeaveCategoryVO(LeaveCategoryVO leaveCategoryVO);

	LeaveType mapFromLeaveTypeVO(LeaveTypeVO leaveTypeVO);

	User mapUserFromVO(UserVO userVO);

	List<LeaveTypeVO> mapLeaveTypeFromBO(List<LeaveType> leaveType);

	List<LeaveCategoryVO> mapLeaveTCategoryFromBO(List<LeaveCategory> leaveCategory);

	Leave mapFromLeaveVO(LeaveVO leaveVO);
	
}