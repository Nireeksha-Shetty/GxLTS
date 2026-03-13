package com.galaxe.lts.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.galaxe.lts.domain.UserSessionRecord;
import com.galaxe.lts.repository.UserSessionRecordRepository;
import com.galaxe.lts.service.UserSessionRecordService;

import java.util.Date;
import java.util.Optional;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@Service
public class UserSessionRecordServiceImpl implements UserSessionRecordService {

	static final Logger log = LogManager.getLogger(UserSessionRecordServiceImpl.class);

	@Autowired
	UserSessionRecordRepository userLoginLogoutAuditRepository;

	/**
	 * Updating user session record when the user logs in
	 */
	@Override
	public void userLoggedIn(Integer userId, String role) throws Exception {	
		log.debug("UserLoginLogoutAuditServiceImpl : userLoggedIn Start");
		
		Optional<UserSessionRecord> existingLogin = userLoginLogoutAuditRepository.findByUserId(userId);
		if (existingLogin.isPresent()) {
			UserSessionRecord loginAudit = existingLogin.get();
			loginAudit.setRole(role);
			loginAudit.setLoggedIn(true);
			loginAudit.setLoggedOut(false);
			loginAudit.setLoginTime(new Date());
			userLoginLogoutAuditRepository.save(loginAudit);
		} else {
			UserSessionRecord loginAudit = new UserSessionRecord();
			loginAudit.setUserId(userId);
			loginAudit.setRole(role);
			loginAudit.setLoggedIn(true);
			loginAudit.setLoggedOut(false);
			loginAudit.setLoginTime(new Date());
			userLoginLogoutAuditRepository.save(loginAudit);
		}
		
		log.debug("UserLoginLogoutAuditServiceImpl : userLoggedIn End");
	}

	/**
	 * Updating user session record when the user logs out
	 */
	@Override
	public void userLoggedOut(Integer userId) throws Exception {		
		log.debug("UserLoginLogoutAuditServiceImpl : userLoggedOut Start");

		Optional<UserSessionRecord> existingLogin = userLoginLogoutAuditRepository.findByUserId(userId);
		if (existingLogin.isPresent()) {
			UserSessionRecord logoutAudit = existingLogin.get();
			logoutAudit.setLoggedOut(true);
			logoutAudit.setLogoutTime(new Date());
			userLoginLogoutAuditRepository.save(logoutAudit);
		}
		
		log.debug("UserLoginLogoutAuditServiceImpl : userLoggedOut End");
	}

}
