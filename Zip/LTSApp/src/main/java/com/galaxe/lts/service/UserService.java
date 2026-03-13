package com.galaxe.lts.service;

import java.util.List;

import com.galaxe.lts.domain.ApprovalAuthority;
import com.galaxe.lts.domain.User;
import com.galaxe.lts.modal.UserVO;

public interface UserService {
	
	UserVO addUserProfile(UserVO userVO) throws Exception;
	
	ApprovalAuthority addApprovalAuthority(ApprovalAuthority approvalAuthority);
	
	List<ApprovalAuthority> getApprovalAuthorityByEmployee(User user);

}
