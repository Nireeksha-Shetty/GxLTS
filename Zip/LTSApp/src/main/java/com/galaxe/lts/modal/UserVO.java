package com.galaxe.lts.modal;

import java.sql.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.Role;
import com.galaxe.lts.domain.User;

import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import lombok.Data;

@Data
public class UserVO {
	
	private Integer id;
	private Integer empCode;
	private String status;
	private String firstName;
	private String lastName;
	private String email;
	private String userPassword;
	private String userToken;
	private String departmentName;
	private String contactNumber;
	private String message;
	private boolean isEnabled;
	@JsonFormat(pattern = "yyyy-MM-dd")
	private Date joiningDate;
	@Temporal(TemporalType.TIME)
	private Date shiftTime;
	private List<Role> role;
}
