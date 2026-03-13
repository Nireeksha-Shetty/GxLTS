package com.lts.LeaveService.service;

import com.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.lts.LeaveService.domain.LeaveSubCategoryMasterVO;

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

}
