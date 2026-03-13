package com.galaxe.lts.holidayservice.entity;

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
	
	@Column(value = "CREATED_BY")
	protected Integer createdBy;

	@Column(value = "CREATED_DATE")
	protected LocalDateTime createdDate;

	@Column(value = "UPDATED_BY")
	protected Integer updatedBy;

	@Column(value = "UPDATED_DATE")
	protected LocalDateTime updatedDate;
}

