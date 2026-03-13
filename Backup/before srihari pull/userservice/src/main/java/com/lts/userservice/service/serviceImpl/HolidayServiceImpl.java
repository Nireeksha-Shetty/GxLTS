package com.lts.userservice.service.serviceImpl;

import java.util.List;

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

	public Mono<HolidayVO> addHoliday(HolidayVO holidayVO) {
		List<String> locations = holidayVO.getLocation();
		if (locations == null || locations.isEmpty()) {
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
				return holidayVO;
			});
		});
	}

	@Override
	public Flux<LocationVO> getAllLocations() {
		return locationRepository.findAll().map(location -> commonMapper.mapFromLocationBO(location));
	}

	@Override
	public Flux<HolidayVO> getAllHoliday() {
		return holidayRepository.findAll().map(holiday -> commonMapper.mapFromHolidayBO(holiday));
	}

	public Flux<HolidayVO> getHolidaysByLocation(String location) {
		return holidayRepository.findHolidaysByLocation(location)
				.map(holiday -> {
					HolidayVO holidayVO = commonMapper.mapFromHolidayBO(holiday);
					holidayVO.setMessage("Holiday Returned");
					return holidayVO;});
	}

	public Flux<HolidayVO> getHolidaysWithLocations() {
		return holidayRepository.findHolidaysWithLocations();
	}

}
