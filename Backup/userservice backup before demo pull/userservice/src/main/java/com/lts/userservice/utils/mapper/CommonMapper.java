package com.lts.userservice.utils.mapper;

import org.mapstruct.Mapper;

import com.lts.userservice.domain.DisplayMode;
import com.lts.userservice.domain.Holiday;
import com.lts.userservice.domain.LeaveBalance;
import com.lts.userservice.domain.Location;
import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.ShiftTime;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.modal.DisplayModeVO;
import com.lts.userservice.modal.HolidayVO;
import com.lts.userservice.modal.LeaveBalanceVO;
import com.lts.userservice.modal.LocationVO;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.ShiftTimeVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.modal.UserProfileVO;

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
	
}
