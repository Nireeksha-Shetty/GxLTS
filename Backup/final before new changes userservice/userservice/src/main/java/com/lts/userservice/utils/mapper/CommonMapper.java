package com.lts.userservice.utils.mapper;

import com.lts.userservice.domain.*;
import com.lts.userservice.modal.*;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CommonMapper {

	Menu mapFromMenuVO(MenuVO menuVO);

	MenuVO mapFromMenuBO(Menu menu);

	MenuVO mapToMenuVO(Menu savedMenu);

	Role mapFromRoleVO(RoleVO roleVO);

	SubMenuVO mapToSubMenuVO(SubMenu savedSubMenu);

	SubMenu mapFromSubMenuVO(SubMenuVO subMenuVO);

	UserProfileVO mapToUserProfileVO(UserProfile user);

	DisplayModeVO mapFromDisplayModeBO(DisplayMode displayMode);

	Holiday mapFromHolidayVO(HolidayVO holidayVO);

	LocationVO mapFromLocationBO(Location location);
	
	Location mapFromLocationVO(LocationVO locationVO);

	HolidayVO mapFromHolidayBO(Holiday holiday);

	ShiftTimeVO mapToShiftTimeVO(ShiftTime shiftTime);

	LeaveBalanceVO mapLeaveBalanceFromBO(LeaveBalance leavebalance);

	MenuConfiguration mapMenuConfigurationFromVO(MenuConfigurationVO menuConfigurationVO);

	MenuConfigurationVO mapMenuConfigurationToVO(MenuConfiguration menuConfiguration);

	RoleVO mapRoleFromBO(Role role);
	
}
