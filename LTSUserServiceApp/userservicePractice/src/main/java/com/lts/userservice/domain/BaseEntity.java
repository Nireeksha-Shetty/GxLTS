//package com.lts.userservice.domain;
//
//
//import java.util.Date;
//
//import org.springframework.data.annotation.CreatedBy;
//import org.springframework.data.annotation.CreatedDate;
//import org.springframework.data.annotation.LastModifiedBy;
//import org.springframework.data.annotation.LastModifiedDate;
//
//import com.fasterxml.jackson.annotation.JsonFormat;
//
//
//import lombok.Data;
//
//@SuppressWarnings("hiding")
//@MappedSuperclass
//@EntityListeners(AuditingEntityListener.class)
//@Data
//public abstract class BaseEntity<String> {
//
//	@CreatedBy
//	@Column(name = "CREATED_BY")
//	protected String createdBy;
//
//	@CreatedDate
//	@Temporal(TemporalType.TIMESTAMP)
////	@JsonFormat(pattern = "yyyy-MM-dd")
//	@Column(name = "CREATED_DATE")
//	protected Date creationDate;
//
//	@LastModifiedBy
//	@Column(name = "UPDATED_BY")
//	protected String lastModifiedBy;
//
//	@LastModifiedDate
//	@Temporal(TemporalType.TIMESTAMP)
//	@Column(name = "UPDATED_DATE")
////	@JsonFormat(pattern = "yyyy-MM-dd")
//	protected Date lastModifiedDate;
//}
