package com.lts.userservice.service.serviceImpl;

import java.util.Date;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.lts.userservice.domain.DisplayMode;
import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.enums.DisplayModes;
import com.lts.userservice.modal.DisplayModeVO;
import com.lts.userservice.repository.DisplayModeRepository;
import com.lts.userservice.repository.UserProfileRepository;
import com.lts.userservice.service.DisplayModeService;
import com.lts.userservice.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class DisplayModeServiceImpl implements DisplayModeService {

	@Autowired
	DisplayModeRepository displayModeRepository;

	@Autowired
	UserProfileRepository userProfileRepository;

	@Autowired
	CommonMapper commonMapper;

	private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);

	@Override
	public Mono<DisplayModeVO> getDisplayMode(String username) {
		LOGGER.info("DisplayModeServiceImpl : getDisplayMode() Started");
		return userProfileRepository.findByUsername(username).flatMap(user -> {
			return displayModeRepository.findByUserId(user.getId()).map(displayMode -> {
				DisplayModeVO displayModeVO = commonMapper.mapFromDisplayModeBO(displayMode);
				displayModeVO.setDisplayModeValue(mapToDisplayModeEnum(displayMode.getDisplayMode()));
				LOGGER.info("DisplayMode : " + displayModeVO);
				return displayModeVO;
			});
		});
	}

	private DisplayModes mapToDisplayModeEnum(int displayMode) {
		LOGGER.info("DisplayModeServiceImpl : mapToDisplayModeEnum() Started");
		switch (displayMode) {
		case 0:
			LOGGER.info("DisplayMode Value : " + displayMode);
			return DisplayModes.DEFAULT;
		case 1:
			LOGGER.info("DisplayMode Value : " + displayMode);
			return DisplayModes.DARK;
		case 2:
			LOGGER.info("DisplayMode Value : " + displayMode);
			return DisplayModes.LIGHT;
		default:
			LOGGER.info("Error : Invalid display mode value " + displayMode);
			throw new IllegalArgumentException("Invalid display mode value: " + displayMode);
		}
	}

	@Override
	public Mono<DisplayModeVO> updateDisplayMode(DisplayModeVO displayModeVO, String username) {
		LOGGER.info("DisplayModeServiceImpl : updateDisplayMode() Started");
		Mono<UserProfile> userMono = userProfileRepository.findByUsername(username);
		return userMono.flatMap(user -> {
			return displayModeRepository.findByUserId(user.getId()).flatMap(existingDisplayMode -> {
				existingDisplayMode.setDisplayMode(mapToDisplayMode(displayModeVO.getDisplayModeValue()));
				return displayModeRepository.save(existingDisplayMode).map(updatedDisplayMode -> {
					DisplayModeVO updatedDisplayModeVO = commonMapper.mapFromDisplayModeBO(updatedDisplayMode);
					LOGGER.info("Updated Display Mode " + updatedDisplayModeVO);
					return updatedDisplayModeVO;
				});
			}).switchIfEmpty(Mono.error(new RuntimeException("Display Mode not found")));
		});
	}

	private Integer mapToDisplayMode(DisplayModes displayModes) {
		LOGGER.info("DisplayModeServiceImpl : mapToDisplayMode() Started");
		switch (displayModes) {
		case DEFAULT:
			LOGGER.info("DisplayMode Value : " + displayModes);
			return 0;
		case DARK:
			LOGGER.info("DisplayMode Value : " + displayModes);
			return 1;
		case LIGHT:
			LOGGER.info("DisplayMode Value : " + displayModes);
			return 2;
		default:
			LOGGER.info("Error : Invalid display mode value " + displayModes);
			throw new IllegalArgumentException("Invalid display mode value: " + displayModes);
		}
	}

}