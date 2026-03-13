package com.galaxe.lts.domain;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.JoinColumn;
import lombok.Data;

@Data
@Entity
@Table(name = "USER")
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String empCode;

	private String status;
	private String firstName;
	private String lastName;
	private String email;
	private String userPassword;
	private String userToken;
	private String departmentName;
	private boolean isEnabled;
	private String contactNumber;

	@JsonFormat(pattern = "yyyy-MM-dd")
	private Date joiningDate;

	@Temporal(TemporalType.TIME)
	private Date shiftTime;

	@ManyToMany
	@JoinTable(name = "USER_ROLE", joinColumns = @JoinColumn(name = "FK_USER_ID", referencedColumnName = "ID"), inverseJoinColumns = @JoinColumn(name = "FK_ROLE_ID", referencedColumnName = "ID"))
	private List<Role> role;

}
