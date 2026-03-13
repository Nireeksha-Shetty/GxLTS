package com.lts.travelservice.responseModal;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class SaveTravelRequestResponse {

    private Integer id;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fromDate;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate toDate;

    private Integer userId;

    private Integer travelModeId;

    private Integer travelReasonId;

    private Integer noOfDays;

    private String empCode;

    private String message;

    private List<Integer> managerId;

    private List<Integer> accountHeadId;

    private List<Integer> indiaHeadId;

    private List<Integer> hrHeadId;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate appliedDate;

    private String travelModeDesc;

    private String travelReasonDesc;

    private Integer travelId;

}
