package com.galaxe.lts.modal;

import java.sql.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.Role;
import com.galaxe.lts.domain.SubMenu;
import com.galaxe.lts.domain.User;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;

@Data
public class LeaveVO {
	
	private Integer id;
	private String leaveDescription;
	private String approvingAuthorities;
	@JsonFormat(pattern = "yyyy-MM-dd")
	private Date fromDate;
	@JsonFormat(pattern = "yyyy-MM-dd")
	private Date toDate;
	private User user;
	private String username;
	private LeaveType leaveType;
	private String message;

}
