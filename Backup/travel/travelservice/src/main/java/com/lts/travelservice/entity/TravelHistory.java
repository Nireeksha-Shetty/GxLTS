package com.lts.travelservice.entity;

import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
@Table(name = "LTS_TRAVEL_HISTORY")
public class TravelHistory extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("FROM_DATE")
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;

	@Column("TO_DATE")
	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;

	@Column("FK_USER_ID")
	private Integer userId;

	@Column("FK_TRAVEL_MODE_ID")
	private Integer travelModeId;
	
	@Column("FK_TRAVEL_DESTINATION_ID")
	private Integer travelDestinationId;

	@Column("NO_OF_DAYS")
	private Integer noOfDays;

	@Column("TRAVEL_MODE_DESC")
	private String travelModeDesc;

	@Column("TRAVEL_REASON_DESC")
	private String travelReasonDesc;

	@Column("FK_TRAVEL_ORIGIN_ID")
	private int travelOriginId;

	@Column("TRAVEL_ORIGIN_DESCRIPTION")
	private String travelOriginDesc;

	@Column("TRAVEL_ATTACHMENT")
	private byte[] fileData;

	@Column("TRAVEL_DESTINATION_DESC")
	private String travelDestinationDesc;
}
