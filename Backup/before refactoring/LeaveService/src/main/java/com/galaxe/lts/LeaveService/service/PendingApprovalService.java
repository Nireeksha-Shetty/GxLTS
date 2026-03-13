package com.galaxe.lts.LeaveService.service;

import com.galaxe.lts.LeaveService.domain.PendingApprovalsVO;

import reactor.core.publisher.Flux;

public interface PendingApprovalService {

	Flux<PendingApprovalsVO> getAllPendingApprovals(String empCode);

}
