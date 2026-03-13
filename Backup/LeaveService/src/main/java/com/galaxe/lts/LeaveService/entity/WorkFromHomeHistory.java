package com.galaxe.lts.LeaveService.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Table("LTS_WFH_HISTORY")
public class WorkFromHomeHistory extends BaseEntity<String>{
    @Id
    private Integer id;

    @Column("FK_USER_ID")
    private Integer userId;

    @Column("FROM_DATE")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fromDate;

    @Column("TO_DATE")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate toDate;

    @Column("WORK_ACCOMPLISHED")
    private String workAccomplished;

    @Column("REASON")
    private String reason;

    @Column("WFH_DESCRIPTION")
    private String wfhDescription;
}
