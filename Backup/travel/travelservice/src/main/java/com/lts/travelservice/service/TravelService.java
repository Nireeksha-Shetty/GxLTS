//package com.lts.travelservice.service;
//
//import java.util.List;
//
//import org.springframework.http.ResponseEntity;
//
//import com.lts.travelservice.domain.APIResponse;
//import com.lts.travelservice.domain.TravelModeVO;
//import com.lts.travelservice.domain.TravelReasonVO;
//import com.lts.travelservice.domain.TravelHistoryVO;
//
//import reactor.core.publisher.Flux;
//import reactor.core.publisher.Mono;
//
//public interface TravelService {
//	
//	Mono<TravelModeVO> createTravelMode(TravelModeVO travelModeVO);
//	
//	Mono<TravelModeVO> updateTravelMode(TravelModeVO travelModeVO);
//	
//	Mono<TravelModeVO> deleteTravelMode(TravelModeVO travelModeVO);
//
//	Mono<TravelReasonVO> createTravelReason(TravelReasonVO travelReasonVO);
//
//	Mono<TravelReasonVO> updateTravelReason(TravelReasonVO travelReasonVO);
//	
//	Mono<TravelReasonVO> deleteTravelReason(TravelReasonVO travelReasonVO);
//
//	Flux<TravelModeVO> getAllTravelMode();
//
//	Flux<TravelReasonVO> getAllTravelReason();
//
////	Mono<TravelHistoryVO> addTravelRequestByEmpId(TravelHistoryVO travelRequestVO, String empCode);
////
////	Flux<TravelHistoryVO> updateTravelCancelRequests(List<TravelHistoryVO> travelRequests);
////
////	Flux<TravelHistoryVO> getTravelRequestsByEmpCode(String empCode);
////
////	Flux<TravelHistoryVO> getTravelRequestsForManagerApprovals(String empCode);
////	
////	Flux<TravelHistoryVO> getTravelRequestsForAccountHeadApprovals(String empCode);
////
////	Flux<TravelHistoryVO> getTravelRequestsForHrHeadApprovals(String empCode);
////
////	Flux<TravelHistoryVO> getTravelRequestsForIndiaHeadApprovals(String empCode);
////	
////	Flux<TravelHistoryVO> approveTravelRequestsForManager(List<TravelHistoryVO> travelRequests);
////	
////	Flux<TravelHistoryVO> approveTravelRequestsForAccountHead(List<TravelHistoryVO> travelRequests);
////
////	Flux<TravelHistoryVO> approveTravelRequestsForIndiaHead(List<TravelHistoryVO> travelRequests);
////
////	Flux<TravelHistoryVO> approveTravelRequestsForHrHead(List<TravelHistoryVO> travelRequests);
////
////	Flux<TravelHistoryVO> rejectTravelRequestsForManager(List<TravelHistoryVO> travelRequests);
////	
////	Flux<TravelHistoryVO> rejectTravelRequestsForAccountHead(List<TravelHistoryVO> travelRequests);
////
////	Flux<TravelHistoryVO> rejectTravelRequestsForIndiaHead(List<TravelHistoryVO> travelRequests);
////
////	Flux<TravelHistoryVO> rejectTravelRequestsForHrHead(List<TravelHistoryVO> travelRequests);
////
////	Mono<TravelHistoryVO> updateTravelRequestStatus(TravelHistoryVO travelRequestVO);
////
////	Flux<TravelHistoryVO> getTravelRequestsHistory(String empCode);
//	
//}
