package com.galaxe.lts.service;

import java.util.List;

import com.galaxe.lts.domain.Leave;
import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.Menu;
import com.galaxe.lts.modal.LeaveCategoryVO;
import com.galaxe.lts.modal.LeaveTypeVO;
import com.galaxe.lts.modal.LeaveVO;
import com.galaxe.lts.modal.MenuVO;
import com.galaxe.lts.modal.SubMenuVO;

public interface LeaveService {

	LeaveCategoryVO createLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName);

	LeaveTypeVO createLeaveType(LeaveTypeVO leaveTypeVO, String userName);
	
	LeaveVO addLeave(LeaveVO leaveVO);
	
	List<LeaveCategoryVO> getAllLeaveCategory();

	List<LeaveTypeVO> getAllLeaveTypeByCategory(Integer categoryId);
	
	List<Leave> getAllLeaveOfUser(String userName);
	
}
