//package com.lts.userservice.service.serviceImpl;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import java.util.List;
//
//import org.apache.logging.log4j.LogManager;
//import org.apache.logging.log4j.Logger;
//
//import com.lts.userservice.domain.DisplayMode;
//import com.lts.userservice.domain.UserProfile;
//import com.lts.userservice.modal.DisplayModeVO;
//import com.lts.userservice.modal.UserVO;
//import com.lts.userservice.repository.UserProfileRepository;
//import com.lts.userservice.service.DisplayModeService;
//import com.lts.userservice.service.UserProfileService;
//import com.lts.userservice.utils.mapper.CommonMapper;
//
//@Service
//public class UserProfileServiceImpl implements UserProfileService {
//
//	@Autowired
//	UserProfileRepository userProfileRepository;
//
////	@Autowired
////	ApprovalAuthorityRepository approvalAuthorityRepository;
//	
//	@Autowired
//	DisplayModeService displayModeService;
//
//	@Autowired
//	CommonMapper commonMapper;
//
//	static final Logger log = LogManager.getLogger(UserProfileServiceImpl.class);
//
//	@Override
//	public UserVO addUserProfile(UserVO userVO) throws Exception {
//		log.debug("UserServiceImpl : addUserProfile Start");
//
//		if (userProfileRepository.findByEmail(userVO.getEmail()).size() > 0) {
//			userVO.setMessage("Email already exists");
//			userVO.setUserPassword(null);
//		} else {
//			UserProfile user = commonMapper.mapUserFromVO(userVO);
//			user.setUserToken("1793757836552");
////			byte[] decodedbyte = Base64.getDecoder().decode(userProfileVO.getUserPassword());
////			String userPassword = new String(decodedbyte);
////			userProfileBO.setUserPassword(new BCryptPasswordEncoder().encode(userPassword));
//			user.setEnabled(true);
//			user.setFirstName(userVO.getFirstName());
//			user.setLastName(userVO.getLastName());
//			userProfileRepository.save(user);
//			DisplayMode displayMode = new DisplayMode();
//			displayMode.setUser(user);
//			displayMode.setCreatedBy(userVO.getFirstName());
//			displayMode.setLastModifiedBy(userVO.getFirstName());
//			DisplayModeVO displayModeVO = commonMapper.mapFromDisplayModeBO(displayMode);
//			displayModeService.createDisplayMode(displayModeVO, userVO.getEmpCode());
//			userVO.setMessage("Account created successfully");
//		}
//
//		log.debug("UserServiceImpl : addUserProfile End");
//		return userVO;
//	}
//
///**
//	 * Getting UserProfile By UserName
//	 */
//	@Override
//	public UserProfile getUserProfileByUserName(String userName) throws Exception {
//		log.debug("UserProfileServiceImpl : getUserProfileByUserName Start");
//		
//		List<UserProfile> userProfileBO = userProfileRepository.findByUserName(userName);
//		UserProfile userProfile = null;
//		if (userProfileBO.size() > 0) {
//			userProfile = userProfileBO.get(0);
//		}
//			
//		log.debug("UserProfileServiceImpl : getUserProfileByUserName End");
//		return userProfile;
//	}
//
////	@Override
////	public ApprovalAuthority addApprovalAuthority(ApprovalAuthority approvalAuthority) {
////		log.debug("UserServiceImpl : addApprovalAuthority Start");
////
////		approvalAuthorityRepository.save(approvalAuthority);
////
////		log.debug("UserServiceImpl : addApprovalAuthority End");
////		return approvalAuthority;
////	}
////
////	@Override
////	public List<ApprovalAuthority> getApprovalAuthorityByEmployee(User user) {
////		log.debug("UserServiceImpl : getApprovalAuthorityByEmployee Start");
////
////		log.debug("UserServiceImpl : getApprovalAuthorityByEmployee End");
////		return approvalAuthorityRepository.findByEmployee(user);
////	}
//
//}