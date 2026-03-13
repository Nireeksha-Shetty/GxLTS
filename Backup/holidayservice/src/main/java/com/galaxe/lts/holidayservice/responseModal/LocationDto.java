package com.galaxe.lts.holidayservice.responseModal;

import lombok.Data;

@Data
public class LocationDto {
    private Integer id;
    private String locCode;
    private String locAddress;
    private String location;
    private Integer countryId;
    private Integer stateId;
    private Integer cityId;
    private Integer pin;
    private String remarks;
}
