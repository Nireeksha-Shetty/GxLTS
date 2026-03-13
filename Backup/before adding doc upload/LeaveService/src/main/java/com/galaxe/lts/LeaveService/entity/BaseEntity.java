package com.galaxe.lts.LeaveService.entity;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.relational.core.mapping.Column;

import lombok.Data;

@SuppressWarnings("hiding")
@Data
public abstract class BaseEntity<String> {
	
	@CreatedBy
	@Column(value = "created_by")
	protected Integer createdBy;

	@CreatedDate
	@Column(value = "created_date")
	protected LocalDateTime createdDate;

	@LastModifiedBy
	@Column(value = "UPDATED_BY")
	protected Integer lastModifiedBy;

	@LastModifiedDate
	@Column(value = "UPDATED_DATE")
	protected LocalDateTime lastModifiedDate;
}
