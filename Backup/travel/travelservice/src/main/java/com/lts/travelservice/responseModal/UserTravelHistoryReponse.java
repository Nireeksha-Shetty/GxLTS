package com.lts.travelservice.responseModal;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.data.relational.core.mapping.Column;
import reactor.core.publisher.Flux;

import java.time.LocalDate;
import java.util.List;

@Data
public class UserTravelHistoryReponse {
    private String travelStatus;

    private String travelModeDesc;

    private String travelReasonDesc;

    private Integer travelId;

    private String userName;

    private Integer id;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fromDate;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate toDate;

    private Integer travelModeId;

    private Integer travelReasonId;

    private Integer noOfDays;

    private String empCode;

    private Integer userId;

    private Integer finalApproverLevel;

    private String message;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate appliedDate;

    private String ApproverComment;

    private int travelOriginId;

    private String travelOriginDesc;

    private byte[] fileData;

    private Integer travelDestinationId;

    private String travelDestinationDesc;

/*    private List<Integer> managerId;

    private List<Integer> accountHeadId;

    private List<Integer> indiaHeadId;

    private List<Integer> hrHeadId;*/

}
