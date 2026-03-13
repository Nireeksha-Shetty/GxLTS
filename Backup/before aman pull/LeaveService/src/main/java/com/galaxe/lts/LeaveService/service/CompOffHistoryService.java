package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;

import reactor.core.publisher.Mono;

public interface CompOffHistoryService {
	
	Mono<CompOffHistoryVO> applyCompOff(CompOffHistoryVO compOffHistoryVO, String empCode);


}
