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

//	@Override
//	Mono<DisplayModeVO> getDisplayMode(String username) {
//
//		UserProfile user = userProfileRepository.findByUsername(username);
////		Integer userID = user.getId(); 
//		DisplayMode displayMode = displayModeRepository.findByUserId(user.getId());
////		if(displayMode.getDisplayMode()==null) {
////			displayMode.setDisplayMode(DisplayModes.DEFAULT);
////			displayModeRepo.save(displayMode);
////		}
//		DisplayModeVO displayModeVO = commonMapper.mapFromDisplayModeBO(displayMode);
//		return displayModeVO;
//	}

	@Override
	public Mono<DisplayModeVO> getDisplayMode(String username) {
		System.out.println("Hi");
		return userProfileRepository.findByUsername(username)
				 .doOnNext(user -> {
			            System.out.println("User found: " + user);
			        })
				.flatMap(user -> {
					return displayModeRepository.findByUserId(user.getId())
							 .doOnError(error -> {
					                System.err.println("Error in finding display mode: " + error);
					            })
							 .map(displayMode -> {
		                            DisplayModeVO displayModeVO = commonMapper.mapFromDisplayModeBO(displayMode);
		                            displayModeVO.setDisplayModeValue(mapToDisplayModeEnum(displayMode.getDisplayMode()));
		                            return displayModeVO;
		                        });
				});
	}
	
	private DisplayModes mapToDisplayModeEnum(int displayMode) {
	    // Add logic to map the integer value to the corresponding enum
	    // For example, if 1 represents DisplayModes.MODE_1, 2 represents DisplayModes.MODE_2, etc.
	    switch (displayMode) {
	        case 0:
	            return DisplayModes.DEFAULT;
	        case 1:
	            return DisplayModes.DARK;
	        case 2:
	            return DisplayModes.LIGHT;
	        // Add more cases for other enum values as needed
	        default:
	            throw new IllegalArgumentException("Invalid display mode value: " + displayMode);
	    }
	}

//	@Override
//	public Mono<DisplayModeVO> updateDisplayMode(DisplayModeVO displayModeVO, String empCode) {
//		// TODO Auto-generated method stub
//		return null;
//	}
	
	@Override
	public Mono<DisplayModeVO> updateDisplayMode(DisplayModeVO displayModeVO, String username) {
	    // Find the user by username
	    Mono<UserProfile> userMono = userProfileRepository.findByUsername(username);

	    return userMono
	            .flatMap(user -> {
	                // Find the existing display mode for the user
	                return displayModeRepository.findByUserId(user.getId())
	                        .flatMap(existingDisplayMode -> {
	                            // Update the existing display mode with values from displayModeVO
	                            existingDisplayMode.setDisplayMode(mapToDisplayMode(displayModeVO.getDisplayModeValue()));

	                            // Save the updated display mode
	                            return displayModeRepository.save(existingDisplayMode)
	                                    .map(updatedDisplayMode -> {
	                                        // Map the updated display mode to DisplayModeVO
	                                        DisplayModeVO updatedDisplayModeVO = commonMapper.mapFromDisplayModeBO(updatedDisplayMode);
	                                        return updatedDisplayModeVO;
	                                    });
	                        })
	                        .switchIfEmpty(Mono.error(new RuntimeException("Display Mode not found")));
	            });
	}

	private Integer mapToDisplayMode(DisplayModes displayModes) {
	    // Add logic to map the integer value to the corresponding enum
	    // For example, if 1 represents DisplayModes.MODE_1, 2 represents DisplayModes.MODE_2, etc.
	    switch (displayModes) {
	        case DEFAULT:
	            return 0;
	        case DARK:
	            return 1;
	        case LIGHT:
	            return 2;
	        // Add more cases for other enum values as needed
	        default:
	            throw new IllegalArgumentException("Invalid display mode value: " + displayModes);
	    }
	}
	
//	@Override
//	public DisplayModeVO updateDisplayMode(DisplayModeVO displayModeVO, String empCode) {
//		UserProfile user = userRepo.findByEmpCode(empCode);
//	    if (user != null) {
//	        DisplayMode existingDisplayMode = displayModeRepo.findByUser(user);
//	        if (existingDisplayMode != null) {
//	            existingDisplayMode.setDisplayMode(displayModeVO.getDisplayMode());
//	            existingDisplayMode.setLastModifiedBy(displayModeVO.getLastModifiedBy());
//	            existingDisplayMode.setLastModifiedDate(new Date());
//
//	            displayModeRepo.save(existingDisplayMode);
//	            displayModeVO.setMessage("Updated Display Mode");
//	        } else {
//	            displayModeVO.setMessage("Display Mode not found for the user");
//	        }
//	    } else {
//	        displayModeVO.setMessage("User Not Available");
//	    }
//	    return displayModeVO;
//	}
	
//	@Override
//	Mono<DisplayModeVO> updateDisplayMode(DisplayModeVO displayModeVO, String username) {
//		
//	}

//	@Override
//	public DisplayModeVO createDisplayMode(DisplayModeVO displayModeVO, String empCode) {
//		UserProfile user = userRepo.findByEmpCode(empCode);
//
//		DisplayMode displayMode = commonMapper.mapFromDisplayModeVO(displayModeVO);
//		displayMode.setCreationDate(new Date());
//		displayMode.setEnabled(true);
//		displayMode.setLastModifiedDate(new Date());
//		displayMode.setDisplayMode(DisplayModes.DEFAULT);
//		displayMode.setUser(user);
//		displayModeRepo.save(displayMode);
//
//		displayModeVO.setMessage("Created Display Mode");
//		return displayModeVO;
//	}

}