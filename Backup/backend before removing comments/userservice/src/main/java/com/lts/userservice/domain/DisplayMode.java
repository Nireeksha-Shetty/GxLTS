package com.lts.userservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.lts.userservice.enums.DisplayModes;

import lombok.Data;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Table("DISPLAY_MODE")
@Data
public class DisplayMode {

	@Id
	private Integer id;

	@Column("DISPLAY_MODE")
	private Integer displayMode;

	@Column("IS_ENABLED")
	private boolean isEnabled;

	@Column("USER_ID")
	private Integer userId;

	@Transient
	private Mono<UserProfile> user;
	
	@Transient
	private DisplayModes displayModeValue;

}
