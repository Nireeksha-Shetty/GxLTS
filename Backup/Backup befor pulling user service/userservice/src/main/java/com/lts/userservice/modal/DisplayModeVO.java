package com.lts.userservice.modal;

import java.util.Date;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;

import com.lts.userservice.domain.UserProfile;
import com.lts.userservice.enums.DisplayModes;

import lombok.Data;
import reactor.core.publisher.Mono;

@Data
public class DisplayModeVO {

	private Integer id;
	
	private DisplayModes displayModeValue;
	
	private int displayMode;
	
	private boolean isEnabled;
	
	private Integer userId;
	
	private Mono<UserProfile> user;
	
}
