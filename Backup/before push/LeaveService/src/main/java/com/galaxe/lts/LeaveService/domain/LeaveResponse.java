package com.galaxe.lts.LeaveService.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Map;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LeaveResponse {

    private String name;
    private Map<LocalDate, String> formattedDate;

}
