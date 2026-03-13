//package com.lts.common.utils.mapper;
//
//import org.mapstruct.Mapper;
//
//import com.lts.travelservice.domain.TravelApprovalStatusVO;
//import com.lts.travelservice.domain.TravelModeVO;
//import com.lts.travelservice.domain.TravelReasonVO;
//import com.lts.travelservice.domain.TravelHistoryVO;
//import com.lts.travelservice.entity.TravelStatus;
//import com.lts.travelservice.entity.TravelMode;
//import com.lts.travelservice.entity.TravelReason;
//import com.lts.travelservice.entity.TravelRequest;
//
//@Mapper(componentModel = "spring")
//public interface CommonMapper {
//	
//	TravelMode mapFromTravelModeVO(TravelModeVO travelModeVO);
//
//	TravelReason mapFromTravelReasonVO(TravelReasonVO travelReasonVO);
//
//	TravelModeVO mapFromTravelModeBO(TravelMode travelMode);
//
//	TravelReasonVO mapFromTravelReasonBO(TravelReason travelReason);
//
//	TravelRequest mapFromTravelRequestVO(TravelHistoryVO travelRequestVO);
//
//	TravelHistoryVO mapFromTravelRequestBO(TravelRequest travelRequest);
//	
//	TravelStatus mapFromTravelApprovalStatusVO(TravelApprovalStatusVO travelApprovalStatusVO);
//	
//	TravelApprovalStatusVO mapFromTravelApprovalStatusBO(TravelStatus travelApprovalStatus);
//
//}
