package com.lts.userservice.modal;


import lombok.Data;

@Data
public class MenuConfigurationVO {

    private Integer id;

    private String menuName;

    private Boolean account_head;

    private Boolean india_head;

    private Boolean hr;

    private Boolean manager;
}
