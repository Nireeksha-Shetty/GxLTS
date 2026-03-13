package com.galaxe.lts.holidayservice.utils.mapper;

import org.mapstruct.Mapper;

import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;

@Mapper(componentModel = "spring")
public interface CommonMapper {

	Holiday mapFromHolidayVO(HolidayVO holidayVO);
	
	HolidayVO mapFromHolidayBO(Holiday holiday);

}
