package com.lts.userservice.modal;

import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.lts.userservice.domain.Location;
import com.lts.userservice.domain.Role;
import com.lts.userservice.service.serviceImpl.FluxRoleDeserializer;
import com.lts.userservice.service.serviceImpl.FluxRoleSerializer;

import lombok.Data;
import reactor.core.publisher.Flux;

@Data
public class HolidayVO {

	private Integer id;
	private String holidayReason;
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate holidayDate;
	private boolean isEnabled;
	private String message;
    private List<String> location; // List of location names

}
