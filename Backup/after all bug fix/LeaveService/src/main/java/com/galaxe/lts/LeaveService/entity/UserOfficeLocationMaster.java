package com.galaxe.lts.LeaveService.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import lombok.Data;

@Data
@Table("LTS_USER_OFFICE_LOC_MASTER")
public class UserOfficeLocationMaster extends BaseEntity<String> {

	@Id
	private Integer id;

	@Column("LOC_CODE")
	private Long  locCode;
	
	@Column("LOC_ADDRESS")
	private String locAddress;
	
	@Column("COUNTRY")
	private String country;
	
	@Column("STATE")
	private String state;
	
	@Column("CITY")
	private String city;
	
	@Column("PIN")
	private Long  pin;
	
	@Column("IS_ENABLED")
	private boolean isEnabled;
	
	@Column("REMARKS")
	private String remarks;

}
