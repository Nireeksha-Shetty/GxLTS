package com.lts.userservice.domain;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

@Table("MENU_CONFIGUATION")
@Data
public class MenuConfiguration {

    @Id
    private Integer id;

    @Column("menu_name")
    private String menuName;

    @Column("account_head")
    private Boolean account_head;

    @Column("india_head")
    private Boolean india_head;

    @Column("hr")
    private Boolean hr;

    @Column("manager")
    private Boolean manager;


}
