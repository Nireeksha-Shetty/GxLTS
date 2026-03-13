package com.galaxe.lts.serviceImpl;

import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.galaxe.common.utils.mapper.CommonMapper;
import com.galaxe.lts.domain.ApprovalAuthority;
import com.galaxe.lts.domain.User;
import com.galaxe.lts.modal.UserVO;
import com.galaxe.lts.repository.ApprovalAuthorityRepository;
import com.galaxe.lts.repository.UserRepository;
import com.galaxe.lts.repository.UserRoleRepository;
import com.galaxe.lts.service.MenuAccessService;
import com.galaxe.lts.service.UserService;

@Service
public class UserServiceImpl implements UserService {

	@Autowired
	UserRepository userRepository;

	@Autowired
	ApprovalAuthorityRepository approvalAuthorityRepository;

	@Autowired
	CommonMapper commonMapper;

	static final Logger log = LogManager.getLogger(UserServiceImpl.class);

	@Override
	public UserVO addUserProfile(UserVO userVO) throws Exception {
		log.debug("UserServiceImpl : addUserProfile Start");

		if (userRepository.findByEmail(userVO.getEmail()).size() > 0) {
			userVO.setMessage("Email already exists");
			userVO.setUserPassword(null);
		} else {
			User user = commonMapper.mapUserFromVO(userVO);
			user.setUserToken("1793757836552");
//			byte[] decodedbyte = Base64.getDecoder().decode(userProfileVO.getUserPassword());
//			String userPassword = new String(decodedbyte);
//			userProfileBO.setUserPassword(new BCryptPasswordEncoder().encode(userPassword));
			user.setEnabled(true);
			userRepository.save(user);
			userVO.setMessage("Account created successfully");
		}

		log.debug("UserServiceImpl : addUserProfile End");
		return userVO;
	}

	@Override
	public ApprovalAuthority addApprovalAuthority(ApprovalAuthority approvalAuthority) {
		log.debug("UserServiceImpl : addApprovalAuthority Start");

		approvalAuthorityRepository.save(approvalAuthority);

		log.debug("UserServiceImpl : addApprovalAuthority End");
		return approvalAuthority;
	}

	@Override
	public List<ApprovalAuthority> getApprovalAuthorityByEmployee(User user) {
		log.debug("UserServiceImpl : getApprovalAuthorityByEmployee Start");

		log.debug("UserServiceImpl : getApprovalAuthorityByEmployee End");
		return approvalAuthorityRepository.findByEmployee(user);
	}

}
