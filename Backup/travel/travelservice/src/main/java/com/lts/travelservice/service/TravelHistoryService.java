package com.lts.travelservice.service;

import com.lts.travelservice.domain.TravelHistoryVO;
import com.lts.travelservice.domain.TravelModeVO;
import com.lts.travelservice.domain.TravelLocationVO;
import com.lts.travelservice.domain.TravelStatusVO;
import com.lts.travelservice.responseModal.UserTravelHistoryReponse;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

public interface TravelHistoryService {
    Mono<TravelHistoryVO> addTravelRequest(TravelHistoryVO travelHistoryVO);

    Flux<TravelModeVO> getAllTravelModes();

    Flux<TravelLocationVO> getAllTravelLocations();

    Flux<UserTravelHistoryReponse> cancelTravelRequest(List<TravelHistoryVO> travelHistoryVO, String empCode);

    Flux<UserTravelHistoryReponse> getAllTravelRequestsOfUser(String empCode);

    Flux<UserTravelHistoryReponse> getAlTravelRequestOfUserWithApproverDetails(String empCode);

   Flux<UserTravelHistoryReponse> getAllTravelRequestOfUserForCancellation(String empcode);

    Flux<UserTravelHistoryReponse> filterTravelRequestDataOfUser(TravelHistoryVO travelHistoryVO, String empcode);

    Flux<TravelStatusVO> getTravelStatusFluxNew(Integer travelId);


}
