//package com.lts.userservice.service.serviceImpl;
//
//import java.util.Date;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import com.lts.userservice.domain.DisplayMode;
//import com.lts.userservice.domain.UserProfile;
//import com.lts.userservice.enums.DisplayModes;
//import com.lts.userservice.modal.DisplayModeVO;
//import com.lts.userservice.repository.DisplayModeRepository;
//import com.lts.userservice.repository.UserProfileRepository;
//import com.lts.userservice.service.DisplayModeService;
//import com.lts.userservice.utils.mapper.CommonMapper;
//
//@Service
//public class DisplayModeServiceImpl implements DisplayModeService {
//
//	@Autowired
//	DisplayModeRepository displayModeRepo;
//
//	@Autowired
//	UserProfileRepository userRepo;
//
//	@Autowired
//	CommonMapper commonMapper;
//
//	@Override
//	public DisplayModeVO getDisplayMode(String empCode) {
//
//		UserProfile user = userRepo.findByEmpCode(empCode);
////		Integer userID = user.getId(); 
//		DisplayMode displayMode = displayModeRepo.findByUser(user);
////		if(displayMode.getDisplayMode()==null) {
////			displayMode.setDisplayMode(DisplayModes.DEFAULT);
////			displayModeRepo.save(displayMode);
////		}
//		DisplayModeVO displayModeVO = commonMapper.mapFromDisplayModeBO(displayMode);
//		return displayModeVO;
//	}
//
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
//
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
//
//}