package com.lts.userservice.service.serviceImpl;

import java.util.Date;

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

	@Override
	public Mono<DisplayModeVO> getDisplayMode(String username) {
		return userProfileRepository.findByUsername(username).flatMap(user -> {
			return displayModeRepository.findByUserId(user.getId()).map(displayMode -> {
				DisplayModeVO displayModeVO = commonMapper.mapFromDisplayModeBO(displayMode);
				displayModeVO.setDisplayModeValue(mapToDisplayModeEnum(displayMode.getDisplayMode()));
				return displayModeVO;
			});
		});
	}

	private DisplayModes mapToDisplayModeEnum(int displayMode) {
		switch (displayMode) {
		case 0:
			return DisplayModes.DEFAULT;
		case 1:
			return DisplayModes.DARK;
		case 2:
			return DisplayModes.LIGHT;
		default:
			throw new IllegalArgumentException("Invalid display mode value: " + displayMode);
		}
	}

	@Override
	public Mono<DisplayModeVO> updateDisplayMode(DisplayModeVO displayModeVO, String username) {
		Mono<UserProfile> userMono = userProfileRepository.findByUsername(username);
		return userMono.flatMap(user -> {
			return displayModeRepository.findByUserId(user.getId()).flatMap(existingDisplayMode -> {
				existingDisplayMode.setDisplayMode(mapToDisplayMode(displayModeVO.getDisplayModeValue()));
				return displayModeRepository.save(existingDisplayMode).map(updatedDisplayMode -> {
					DisplayModeVO updatedDisplayModeVO = commonMapper.mapFromDisplayModeBO(updatedDisplayMode);
					return updatedDisplayModeVO;
				});
			}).switchIfEmpty(Mono.error(new RuntimeException("Display Mode not found")));
		});
	}

	private Integer mapToDisplayMode(DisplayModes displayModes) {
		switch (displayModes) {
		case DEFAULT:
			return 0;
		case DARK:
			return 1;
		case LIGHT:
			return 2;
		default:
			throw new IllegalArgumentException("Invalid display mode value: " + displayModes);
		}
	}

}