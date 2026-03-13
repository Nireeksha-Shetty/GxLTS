package com.galaxe.lts.LeaveService.utils.mapper;

import java.util.List;

import org.mapstruct.Mapper;

import com.galaxe.lts.LeaveService.domain.LeaveAllocationVO;
import com.galaxe.lts.LeaveService.domain.LeaveBalanceVO;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveLimitVO;
import com.galaxe.lts.LeaveService.domain.LeaveStatusVO;
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.NegetiveLeaveConfigVO;
import com.galaxe.lts.LeaveService.domain.StatusMasterVO;
import com.galaxe.lts.LeaveService.domain.SystemConfigVO;
import com.galaxe.lts.LeaveService.domain.UserDeptMasterVO;
import com.galaxe.lts.LeaveService.domain.UserOfficeLocationMasterVO;
import com.galaxe.lts.LeaveService.domain.UserRoleMasterVO;
import com.galaxe.lts.LeaveService.entity.LeaveAllocation;
import com.galaxe.lts.LeaveService.entity.LeaveBalance;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.LeaveHistory;
import com.galaxe.lts.LeaveService.entity.LeaveLimit;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;
import com.galaxe.lts.LeaveService.entity.LeaveSubCategoryMaster;
import com.galaxe.lts.LeaveService.entity.NegetiveLeaveConfig;
import com.galaxe.lts.LeaveService.entity.StatusMaster;
import com.galaxe.lts.LeaveService.entity.SystemConfig;
import com.galaxe.lts.LeaveService.entity.UserDeptMaster;
import com.galaxe.lts.LeaveService.entity.UserOfficeLocationMaster;
import com.galaxe.lts.LeaveService.entity.UserRoleMaster;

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
	
	UserOfficeLocationMasterVO mapUserOfficeLocationMasterFromBO(UserOfficeLocationMaster userOfficeLocationMaster);

	UserDeptMasterVO mapUserDeptMasterFromBO(UserDeptMaster departmentMaster);

	UserRoleMasterVO mapUserRoleMasterFromBO(UserRoleMaster roleMaster);

	LeaveAllocationVO mapLeaveAlloactionFromBO(LeaveAllocation leaveAllocation);

	SystemConfigVO mapSystemConfigFromBO(SystemConfig systemConfig);

	LeaveStatusVO mapLeaveStatusFromBO(LeaveStatus leaveStatus);
	
}
