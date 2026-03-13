package com.galaxe.lts.domain;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "LEAVES")
public class Leave {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String leaveDescription;
	
	private String approvingAuthorities;
	
	@Enumerated(EnumType.STRING)
	private LeaveStatus status;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private Date fromDate;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private Date toDate;

	@ManyToOne
	@JoinColumn(name = "USER_ID")
	private User user;

	@ManyToOne
	@JoinColumn(name = "LEAVE_TYPE_ID")
	private LeaveType leaveType;
}
