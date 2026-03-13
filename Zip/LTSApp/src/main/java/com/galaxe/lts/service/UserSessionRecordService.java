package com.galaxe.lts.service;

public interface UserSessionRecordService {
	
	 public void userLoggedIn(Integer userId, String role) throws Exception;
	 
	 public void userLoggedOut(Integer userId) throws Exception;

}
