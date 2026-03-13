package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveSubCategoryMasterVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveSubCategoryMasterService {

	Mono<LeaveSubCategoryMasterVO> createLeaveSubCategory(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO,
			String empCode);

	Mono<LeaveSubCategoryMasterVO> editLeaveSubCategory(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO,
			String empCode);

	Mono<LeaveSubCategoryMasterVO> deleteLeaveSubCategory(LeaveSubCategoryMasterVO leaveSubCategoryMasterVO,
			String empCode);

	Flux<LeaveSubCategoryMasterVO> getAllLeaveSubCategory();

	Flux<LeaveSubCategoryMasterVO> getAllLeaveSubCategoryByCategory(Integer leaveCategory);
	
	Flux<LeaveSubCategoryMasterVO> getAllGeneralLeave();

	Flux<LeaveSubCategoryMasterVO> getAllSpecialLeave();

}
