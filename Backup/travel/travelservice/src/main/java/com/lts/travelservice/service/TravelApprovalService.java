package com.lts.travelservice.service;

import com.lts.travelservice.domain.TravelHistoryVO;
import com.lts.travelservice.responseModal.UserTravelHistoryReponse;
import reactor.core.publisher.Flux;

import java.util.List;

public interface TravelApprovalService {
    Flux<TravelHistoryVO> approveTravelRequest(List<TravelHistoryVO> travelHistoryVOList, String empCode, String roleName);

    Flux<TravelHistoryVO> rejectTravelRequest(List<TravelHistoryVO> travelHistoryVOList, String empCode, String roleName);

    Flux<UserTravelHistoryReponse> getAllTravelRequestForApprover(String empCode);
}
