package com.lts.LeaveService.utils.mapper;

import org.mapstruct.Mapper;

import com.lts.LeaveService.domain.LeaveBalanceVO;
import com.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.lts.LeaveService.domain.LeaveHistoryVO;
import com.lts.LeaveService.domain.LeaveLimitVO;
import com.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.lts.LeaveService.domain.StatusMasterVO;
import com.lts.LeaveService.entity.LeaveBalance;
import com.lts.LeaveService.entity.LeaveCategoryMaster;
import com.lts.LeaveService.entity.LeaveHistory;
import com.lts.LeaveService.entity.LeaveLimit;
import com.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.lts.LeaveService.entity.NegetiveLeaveConfig;
import com.lts.LeaveService.entity.StatusMaster;



@Mapper(componentModel = "spring")
public interface CommonMapper {

//
//	LeaveCategoryVO mapLeaveCategoryFromBO(LeaveCategory leaveCategory);
//
//	LeaveTypeVO mapLeaveTypeFromBO(LeaveType leaveType);
//
//	Leave mapLeaveFromVO(LeaveVO leaveVO);
//
//	LeaveVO mapLeaveFromBO(Leave leave);
//
//	CompOff mapCompOffFromVO(CompOffVO compOffVO);
//
//	CompOffVO mapCompOffFromBO(CompOff compOff);
//
//	LeaveCategory mapLeaveCategoryFromVO(LeaveCategoryVO leaveCategoryVO);
//
//	LeaveType mapLeaveTypeFromVO(LeaveTypeVO leaveTypeVO);
//
//	LeaveTypeLimitsVO mapLeaveTypeLimitFromBO(LeaveTypeLimits leaveTypeLimt);
//
//	NegetiveLeaveConfig mapNegetiveLeaveConfigFromVO(NegetiveLeaveConfigVO negetiveLeaveConfigVO);
//
//	NegetiveLeaveConfigVO mapNegetiveLeaveConfigFromBO(NegetiveLeaveConfig negetiveLeaveConfig);
	
	LeaveCategoryMaster mapLeaveClassificationMasterFromVO(LeaveCategoryMasterVO leaveClassificationMasterVO);

	LeaveCategoryMasterVO mapLeaveClassificationMasterFromBO(LeaveCategoryMaster leaveClassificationMaster);

	NegetiveLeaveConfig mapNegetiveLeaveConfigFromVO(NegetiveLeaveConfigVO negetiveLeaveConfigVO);

	NegetiveLeaveConfigVO mapNegetiveLeaveConfigFromBO(NegetiveLeaveConfig negetiveLeaveConfig);

	LeaveLimitVO mapLeaveLimitFromBO(LeaveLimit leaveLimit);

	StatusMaster mapStatusMasterFromVO(StatusMasterVO statusMasterVO);

	StatusMasterVO mapStatusMasterFromBO(StatusMaster statusMaster);

	LeaveSubCategoryMaster mapLeaveSubCategoryMasterFromVO(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO);

	LeaveSubCategoryMasterVO mapLeaveSubCategoryMasterFromBO(LeaveSubCategoryMaster leaveSubCategoryMaster);

	LeaveHistory mapLeaveHistoryFromVO(LeaveHistoryVO leaveHistoryVO);

	LeaveBalanceVO mapLeaveBalanceFromBO(LeaveBalance leaveBalance);

	LeaveHistoryVO mapLeaveHistoryFromBO(LeaveHistory leaveHistory);

	
}
