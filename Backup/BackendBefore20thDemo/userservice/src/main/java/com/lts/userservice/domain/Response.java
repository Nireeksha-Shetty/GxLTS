package com.lts.userservice.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Response {

	int statusCode;
	String message;
	Object data;

	public static Response success(int statusCode, String message, Object data) {
		return new Response(statusCode, message, data);
	}

	public static Response error(int statusCode, String message) {
		return new Response(statusCode, message, null);
	}
	
	public static Response successWithStatusCode(int statusCode) {
		return new Response(statusCode, null, null);
	}
	
	public static Response successWithMessage(int statusCode, String message) {
		return new Response(statusCode, message, null);
	}

}