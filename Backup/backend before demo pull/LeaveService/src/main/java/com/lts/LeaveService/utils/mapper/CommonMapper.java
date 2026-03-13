package com.lts.LeaveService.utils.mapper;

import org.mapstruct.Mapper;

import com.lts.LeaveService.domain.CompOff;
import com.lts.LeaveService.domain.Leave;
import com.lts.LeaveService.domain.LeaveCategory;
import com.lts.LeaveService.domain.LeaveType;
import com.lts.LeaveService.modal.CompOffVO;
import com.lts.LeaveService.modal.LeaveCategoryVO;
import com.lts.LeaveService.modal.LeaveTypeVO;
import com.lts.LeaveService.modal.LeaveVO;

@Mapper(componentModel = "spring")
public interface CommonMapper {

	LeaveCategoryVO mapLeaveCategoryFromBO(LeaveCategory leaveCategory);

	LeaveTypeVO mapLeaveTypeFromBO(LeaveType leaveType);

	Leave mapLeaveFromVO(LeaveVO leaveVO);

	LeaveVO mapLeaveFromBO(Leave leave);

	CompOff mapCompOffFromVO(CompOffVO compOffVO);

	CompOffVO mapCompOffFromBO(CompOff compOff);
	
}
