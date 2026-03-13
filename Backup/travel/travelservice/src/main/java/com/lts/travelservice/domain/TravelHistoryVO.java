package com.lts.travelservice.domain;


import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.lts.travelservice.service.serviceImpl.TravelStatusFluxDeserializer;
import com.lts.travelservice.service.serviceImpl.TravelStatusFluxSerializer;


import com.fasterxml.jackson.annotation.JsonFormat;


import lombok.Data;
import org.springframework.core.io.buffer.DataBuffer;
import reactor.core.publisher.Flux;

@Data
public class TravelHistoryVO {

	private Integer id;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate fromDate;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate toDate;

	private Integer userId;

	private Integer travelModeId;

	private Integer travelId;

	private Integer noOfDays;

	private String empCode;

	private String message;

	private String userComment;

	private String approverComment;

	private List<Integer> managerId;

	private List<Integer> accountHeadId;

	private List<Integer> indiaHeadId;

	private List<Integer> hrHeadId;
	
	private List<Integer> financeApprover;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private LocalDate appliedDate;

	private String travelStatus;

	private String travelModeDesc;

	private String travelReasonDesc;

	@JsonSerialize(using = TravelStatusFluxSerializer.class)
	@JsonDeserialize(using = TravelStatusFluxDeserializer.class)
	private Flux<TravelStatusVO> travelStatusVOFlux;

	private Boolean isFinal;

	private String userName;

	private String status;

	private int travelOriginId;

	private String travelOriginDesc;

	private String travelDestinationDesc;

	private byte[] fileData;

	private Integer travelDestinationId;
}
