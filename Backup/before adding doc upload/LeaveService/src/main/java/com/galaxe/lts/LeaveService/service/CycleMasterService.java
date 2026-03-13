package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.CycleMasterVO;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface CycleMasterService {
	
	Mono<CycleMasterVO> createLopCycle(CycleMasterVO cycleMasterVO,
			String empCode);

	Mono<CycleMasterVO> editLopCycle(CycleMasterVO cycleMasterVO,
			String empCode);
	
	Mono<CycleMasterVO> deleteLopCycle(CycleMasterVO cycleMasterVO,
			String empCode);
	
	Flux<CycleMasterVO> getAllLopCycle();
	
}
