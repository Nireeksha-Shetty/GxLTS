package com.galaxe.lts.LeaveService.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.galaxe.lts.LeaveService.domain.CompOffApprovalsVO;
import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.domain.CompOffStatusVO;
import com.galaxe.lts.LeaveService.domain.LeaveApprovalsVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveStatusVO;
import com.galaxe.lts.LeaveService.domain.UserCompOffVO;
import com.galaxe.lts.LeaveService.domain.UserLeaveVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface CompOffHistoryService {
	
	Mono<CompOffHistoryVO> applyCompOff(CompOffHistoryVO compOffHistoryVO, String empCode);
	
	Flux<UserCompOffVO> getAllCompOffOfUser(String empcode);
	
	Flux<CompOffApprovalsVO> getAllCompOffForApprover(String empCode);
	
	Flux<CompOffApprovalsVO> approveCompOff(List<CompOffApprovalsVO> CompOffApprovalsVO, String empcode, String role);
	
	Flux<CompOffApprovalsVO> rejectCompOff(List<CompOffApprovalsVO> CompOffApprovalsVO, String empcode, String role);
	
	Flux<CompOffStatusVO> getAllCompOffStatusBasedOnCompOffId(Integer id);
	
	Flux<UserCompOffVO> filterCompOffOfUser(UserCompOffVO userCompOffVO, String empcode);

}
