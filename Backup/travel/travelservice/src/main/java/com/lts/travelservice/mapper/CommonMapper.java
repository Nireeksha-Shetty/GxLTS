package com.lts.travelservice.mapper;


import com.lts.travelservice.domain.TravelHistoryVO;
import com.lts.travelservice.domain.TravelModeVO;
import com.lts.travelservice.domain.TravelLocationVO;
import com.lts.travelservice.domain.TravelStatusVO;
import com.lts.travelservice.entity.TravelHistory;
import com.lts.travelservice.entity.TravelLocation;
import com.lts.travelservice.entity.TravelMode;
import com.lts.travelservice.entity.TravelStatus;
import com.lts.travelservice.responseModal.UserTravelHistoryReponse;
import org.mapstruct.Mapper;


@Mapper(componentModel = "spring")
public interface CommonMapper {

    TravelHistory mapTravelHistoryFromVO(TravelHistoryVO travelHistoryVO);

    TravelLocationVO mapFromTravelReasonBO(TravelLocation travelReason);

    TravelModeVO mapFromTravelModeBO(TravelMode travelMode);

    TravelHistoryVO mapTravelHistoryFromBO(TravelHistory travelHistory);

    TravelStatusVO mapTravelStatusFromBO(TravelStatus travelStatus);

    UserTravelHistoryReponse mapTravelHistoryUserResponseFromBO(TravelHistoryVO originalTravelHistory);
}
