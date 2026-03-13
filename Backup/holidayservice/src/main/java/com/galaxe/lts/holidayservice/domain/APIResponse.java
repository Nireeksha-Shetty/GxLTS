package com.galaxe.lts.holidayservice.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class APIResponse {

	int statusCode;
	String status;
	String message;
	Object data;

	public static APIResponse success(int statusCode, String status , String message, Object data) {
		return new APIResponse(statusCode,status, message, data);
	}

	public static APIResponse error(int statusCode, String status, String message) {
		return new APIResponse(statusCode,status, message, null);
	}
	
	public static APIResponse successWithMessage(int statusCode, String status , String message) {
		return new APIResponse(statusCode,status, message, null);
	}

}