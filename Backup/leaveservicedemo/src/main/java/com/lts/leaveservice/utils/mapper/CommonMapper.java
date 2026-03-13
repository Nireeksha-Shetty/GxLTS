package com.lts.leaveservice.utils.mapper;

import org.mapstruct.Mapper;

import com.lts.leaveservice.domain.Leave;
import com.lts.leaveservice.domain.LeaveCategory;
import com.lts.leaveservice.domain.LeaveType;
import com.lts.leaveservice.modal.LeaveCategoryVO;
import com.lts.leaveservice.modal.LeaveTypeVO;
import com.lts.leaveservice.modal.LeaveVO;

@Mapper(componentModel = "spring")
public interface CommonMapper {

	LeaveCategoryVO mapLeaveCategoryFromBO(LeaveCategory leaveCategory);

	LeaveTypeVO mapLeaveTypeFromBO(LeaveType leaveType);

	Leave mapLeaveFromVO(LeaveVO leaveVO);
	


}
