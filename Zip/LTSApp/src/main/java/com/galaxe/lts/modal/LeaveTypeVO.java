package com.galaxe.lts.modal;

import java.sql.Date;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.galaxe.lts.domain.LeaveCategory;

import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;

@Data
public class LeaveTypeVO {

	private Integer id;
	private String leaveType;
	private LeaveCategory leaveCategory;
	private boolean isEnabled;
	private String createdBy;
	private String lastModifiedBy;
	private Date creationDate;
	private Date lastModifiedDate;
	private String message;
	}
