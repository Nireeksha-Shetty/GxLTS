//package com.lts.userservice.domain;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.relational.core.mapping.Table;
//
//import com.lts.userservice.enums.DisplayModes;
//
//import lombok.Data;
//
//@Data
//@Table(name = "DISPLAY_MODES")
//public class DisplayMode extends BaseEntity<String> {
//
//	@Id
////	@GeneratedValue(strategy = GenerationType.IDENTITY)
//	private Integer id;
//	private DisplayModes displayMode;
//	
//	@OneToOne
//	@JoinColumn(name = "FK_USER_PROFILE_ID", referencedColumnName = "id")
//	private UserProfile user;
//	
//	private boolean isEnabled;
//}
