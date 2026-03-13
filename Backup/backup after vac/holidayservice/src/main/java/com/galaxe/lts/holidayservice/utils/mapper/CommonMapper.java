package com.galaxe.lts.holidayservice.utils.mapper;

import org.mapstruct.Mapper;

import com.galaxe.lts.holidayservice.domain.AdminHolidayVO;
import com.galaxe.lts.holidayservice.domain.HolidayLocationVO;
import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.domain.UserHolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;
import com.galaxe.lts.holidayservice.entity.HolidayLocation;

@Mapper(componentModel = "spring")
public interface CommonMapper {

	Holiday mapFromHolidayVO(HolidayVO holidayVO);
	
	HolidayVO mapFromHolidayBO(Holiday holiday);
	
	AdminHolidayVO mapFromAdminHolidayBO(Holiday holiday);
	
	UserHolidayVO mapFromUserHolidayBO(Holiday holiday);

	HolidayLocationVO mapFromHolidayLocationBO(HolidayLocation holiday);


}
