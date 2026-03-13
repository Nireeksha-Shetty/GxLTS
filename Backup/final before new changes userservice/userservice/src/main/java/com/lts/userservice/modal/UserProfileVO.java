package com.lts.userservice.modal;

import lombok.Data;
import reactor.core.publisher.Flux;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Column;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.lts.userservice.domain.Role;
import com.lts.userservice.service.serviceImpl.FluxRoleDeserializer;
import com.lts.userservice.service.serviceImpl.FluxRoleSerializer;

@Data
public class UserProfileVO {

	private Integer id;

	private String firstName;

	private String lastName;

	private String empCode;
	
	private String message;
	
	private String username;
	
	private String location;

	private String department;
	
	private String contactNumber;
	
	private Integer shiftTimeId;
	
	private ShiftTimeVO shiftTimeVo;

	@JsonSerialize(using = FluxRoleSerializer.class)
	@JsonDeserialize(using = FluxRoleDeserializer.class)
	private Flux<Role> userRole;

}
