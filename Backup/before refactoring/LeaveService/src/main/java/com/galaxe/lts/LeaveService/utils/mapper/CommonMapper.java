package com.galaxe.lts.LeaveService.utils.mapper;

import java.util.List;

import com.galaxe.lts.LeaveService.domain.*;
import com.galaxe.lts.LeaveService.entity.*;
import org.mapstruct.Mapper;

import reactor.core.publisher.Flux;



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

	LeaveLimit mapLeaveLimitFromVO(LeaveLimitVO leaveLimitVO);

	StatusMaster mapStatusMasterFromVO(StatusMasterVO statusMasterVO);

	StatusMasterVO mapStatusMasterFromBO(StatusMaster statusMaster);

	LeaveSubCategoryMaster mapLeaveSubCategoryMasterFromVO(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO);

	LeaveSubCategoryMasterVO mapLeaveSubCategoryMasterFromBO(LeaveSubCategoryMaster leaveSubCategoryMaster);

	LeaveHistory mapLeaveHistoryFromVO(LeaveHistoryVO leaveHistoryVO);

	LeaveBalanceVO mapLeaveBalanceFromBO(LeaveBalance leaveBalance);

	LeaveHistoryVO mapLeaveHistoryFromBO(LeaveHistory leaveHistory);
	
	UserLeaveVO mapUserLeaveFromBO(LeaveHistory leaveHistory);

	LeaveApprovalsVO mapLeaveApprovalsFromBO(LeaveHistory leaveHistory);
	
	UserOfficeLocationMasterVO mapUserOfficeLocationMasterFromBO(UserOfficeLocationMaster userOfficeLocationMaster);

	UserDeptMasterVO mapUserDeptMasterFromBO(UserDeptMaster departmentMaster);

	UserRoleMasterVO mapUserRoleMasterFromBO(UserRoleMaster roleMaster);

	LeaveAllocationVO mapLeaveAlloactionFromBO(LeaveAllocation leaveAllocation);

	SystemConfigVO mapSystemConfigFromBO(SystemConfig systemConfig);

	LeaveStatusVO mapLeaveStatusFromBO(LeaveStatus leaveStatus);

	LtsColorMasterVO mapLtsColorMasterFromBO(LtsColorMaster ltsColorMaster);

	CompOffHistory mapCompOffFromVO(CompOffHistoryVO compOffHistoryVO);
	
	CompOffHistory mapUserCompOffFromVO(UserCompOffVO userCompOffVO);

	UserCompOffVO mapCompOffFromBO(CompOffHistory compOffHistory);

	CompOffApprovalsVO mapCompOffApprovalsFromBO(CompOffHistory compOffHistory);

	CompOffStatusVO mapCompOffStatusFromBO(CompOffStatus compOffStatus);
	
}
