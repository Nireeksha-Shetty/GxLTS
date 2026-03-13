package com.galaxe.lts.modal;

import java.sql.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.User;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.Data;

@Data
public class LeaveCategoryVO {

	private Integer id;
	private String leaveCategory;
	private List<LeaveType> leaveType;
	private boolean isEnabled;
	private String createdBy;
	private String lastModifiedBy;
	private Date creationDate;
	private Date lastModifiedDate;
	private String message;	
}
