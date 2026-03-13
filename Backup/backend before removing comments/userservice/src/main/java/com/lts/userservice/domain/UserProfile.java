package com.lts.userservice.domain;

import lombok.Data;
import reactor.core.publisher.Flux;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;


@Table("USER_PROFILE")
@Data
public class UserProfile {

	@Id
	@Column("id")
	private Integer id;

	@Column("FIRST_NAME")
	private String firstName;

	@Column("LAST_NAME")
	private String lastName;

	@Column("EMP_CODE")
	private String empCode;
	
	@Column("USERNAME")
	private String username;
	
	@Column("JOINING_DATE")
	private LocalDate  joiningDate;
	
	@Column("ISENABLED")
	private boolean isEnabled;
	
	@Column("LOCATION")
	private String location;

	@Transient
	private Flux<Role> userRole;

}