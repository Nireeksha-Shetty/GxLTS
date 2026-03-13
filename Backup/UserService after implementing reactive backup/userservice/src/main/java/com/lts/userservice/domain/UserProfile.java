package com.lts.userservice.domain;

import lombok.Data;
import reactor.core.publisher.Flux;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;


@Table("USER_PROFILE")
@Data
public class UserProfile {

	@Id
	private Integer id;

	@Column("FIRST_NAME")
	private String firstName;

	@Column("LAST_NAME")
	private String lastName;

	@Column("EMP_CODE")
	private String empCode;
	
	@Column("USERNAME")
	private String username;

	@Transient
	private Flux<Role> userRole;

}