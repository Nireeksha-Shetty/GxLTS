package com.lts.LeaveService.service;

import com.lts.LeaveService.domain.LeaveCategoryMasterVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface LeaveCategoryMasterService {

	Mono<LeaveCategoryMasterVO> createLeaveCategory(LeaveCategoryMasterVO leaveCategoryMasterVO,
			String empCode);

	Mono<LeaveCategoryMasterVO> editLeaveCategory(LeaveCategoryMasterVO leaveCategoryMasterVO,
			String empCode);

	Mono<LeaveCategoryMasterVO> deleteLeaveCategory(LeaveCategoryMasterVO leaveCategoryMasterVO,
			String empCode);

	Flux<LeaveCategoryMasterVO> getAllLeaveCategory();

}
