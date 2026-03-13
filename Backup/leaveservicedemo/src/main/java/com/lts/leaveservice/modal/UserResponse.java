package com.lts.leaveservice.modal;

import java.util.List;

import lombok.Data;

@Data
public class UserResponse {
	
    private List<UserProfile> data;

    // Getter and Setter for data
}