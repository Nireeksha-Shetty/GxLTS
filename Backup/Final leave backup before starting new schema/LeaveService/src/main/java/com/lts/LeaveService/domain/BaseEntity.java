package com.lts.LeaveService.domain;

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
	protected String createdBy;

	@CreatedDate
	@Column(value = "creation_date")
	protected LocalDateTime creationDate;

	@LastModifiedBy
	@Column(value = "last_modified_by")
	protected String lastModifiedBy;

	@LastModifiedDate
	@Column(value = "last_modified_date")
	protected LocalDateTime lastModifiedDate;
}
