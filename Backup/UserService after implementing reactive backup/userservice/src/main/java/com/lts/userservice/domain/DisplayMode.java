//package com.lts.userservice.domain;
//
//import com.lts.userservice.enums.DisplayModes;
//
//import jakarta.persistence.Entity;
//import jakarta.persistence.GeneratedValue;
//import jakarta.persistence.GenerationType;
//import jakarta.persistence.Id;
//import jakarta.persistence.JoinColumn;
//import jakarta.persistence.OneToOne;
//import jakarta.persistence.Table;
//import lombok.Data;
//
//@Entity
//@Data
//@Table(name = "DISPLAY_MODES")
//public class DisplayMode extends BaseEntity<String> {
//
//	@Id
//	@GeneratedValue(strategy = GenerationType.IDENTITY)
//	private Integer id;
//	private DisplayModes displayMode;
//	
//	@OneToOne
//	@JoinColumn(name = "FK_USER_PROFILE_ID", referencedColumnName = "id")
//	private UserProfile user;
//	
//	private boolean isEnabled;
//}
