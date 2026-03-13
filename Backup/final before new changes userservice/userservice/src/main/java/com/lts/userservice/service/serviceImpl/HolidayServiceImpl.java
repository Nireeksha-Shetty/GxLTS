package com.lts.userservice.service.serviceImpl;

import java.util.List;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.lts.userservice.domain.Holiday;
import com.lts.userservice.domain.LocationHoliday;
import com.lts.userservice.modal.HolidayVO;
import com.lts.userservice.modal.LocationVO;
import com.lts.userservice.repository.HolidayRepository;
import com.lts.userservice.repository.LocationHolidayRepository;
import com.lts.userservice.repository.LocationRepository;
import com.lts.userservice.service.HolidayService;
import com.lts.userservice.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class HolidayServiceImpl implements HolidayService {

	@Autowired
	HolidayRepository holidayRepository;

	@Autowired
	LocationRepository locationRepository;

	@Autowired
	LocationHolidayRepository locationHolidayRepository;

	@Autowired
	CommonMapper commonMapper;

	private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

	public Mono<HolidayVO> addHoliday(HolidayVO holidayVO) {
		LOGGER.info("HolidayServiceImpl : addHoliday() Started");
		List<String> locations = holidayVO.getLocation();
		if (locations == null || locations.isEmpty()) {
			LOGGER.info("Error : No locations provided");
			return Mono.error(new RuntimeException("No locations provided"));
		}
		Holiday holiday = new Holiday();
		holiday.setHolidayReason(holidayVO.getHolidayReason());
		holiday.setHolidayDate(holidayVO.getHolidayDate());
		holiday.setEnabled(true);
		return holidayRepository.save(holiday).flatMap(savedHoliday -> {
			return Flux.fromIterable(locations).flatMap(locationName -> {
				return locationRepository.findByLocation(locationName)
						.switchIfEmpty(Mono.error(new RuntimeException("Location not found: " + locationName)))
						.flatMap(location -> {
							LocationHoliday locationHoliday = new LocationHoliday();
							locationHoliday.setFkLocationId(location.getId());
							locationHoliday.setFkHolidayId(savedHoliday.getId());
							return locationHolidayRepository.save(locationHoliday);
						});
			}).collectList().map(locationsList -> {
				holidayVO.setId(savedHoliday.getId());
				holidayVO.setMessage("Holiday added successfully");
				LOGGER.info("Holiday Added : " + holidayVO);
				return holidayVO;
			});
		});
	}

	@Override
	public Flux<LocationVO> getAllLocations() {
		LOGGER.info("HolidayServiceImpl : getAllLocations() Started");
		return locationRepository.findAll().map(location -> commonMapper.mapFromLocationBO(location));
	}

	@Override
	public Flux<HolidayVO> getAllHoliday() {
		LOGGER.info("HolidayServiceImpl : getAllHoliday() Started");
		return holidayRepository.findAll().map(holiday -> commonMapper.mapFromHolidayBO(holiday));
	}

	public Flux<HolidayVO> getHolidaysByLocation(String location) {
		LOGGER.info("HolidayServiceImpl : getHolidaysByLocation() Started");
		return holidayRepository.findHolidaysByLocation(location)
				.map(holiday -> {
					HolidayVO holidayVO = commonMapper.mapFromHolidayBO(holiday);
					holidayVO.setMessage("Holiday Returned");
//					LOGGER.info("Holidays By Location : " + holidayVO);
					return holidayVO;});
	}

	public Flux<HolidayVO> getHolidaysWithLocations() {
		LOGGER.info("HolidayServiceImpl : getHolidaysWithLocations() Started");
		return holidayRepository.findHolidaysWithLocations();
	}
	
	@Override
	public Mono<HolidayVO> updateHoliday(HolidayVO holidayVO) {
		LOGGER.info("HolidayServiceImpl : updateHoliday() Started");
		return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday ->{
			existingHoliday.setHolidayDate(holidayVO.getHolidayDate());
			existingHoliday.setHolidayReason(holidayVO.getHolidayReason());
			return holidayRepository.save(existingHoliday).map(mapHoliday->{
				HolidayVO updatedHoliday = commonMapper.mapFromHolidayBO(existingHoliday);
				LOGGER.info("Updated Holiday: " + updatedHoliday);
				return updatedHoliday;
			});
		});
	}

	@Override
	public Mono<HolidayVO> deleteHoliday(HolidayVO holidayVO) {
		LOGGER.info("HolidayServiceImpl : deleteHoliday() Started");
		return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday ->{
			existingHoliday.setEnabled(false);
			return holidayRepository.save(existingHoliday).map(mapHoliday->{
				HolidayVO updatedHoliday = commonMapper.mapFromHolidayBO(existingHoliday);
				LOGGER.info("Deleted Holiday: " + updatedHoliday);
				return updatedHoliday;
			});
		});
	}

}
