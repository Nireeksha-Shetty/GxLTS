package com.lts.userservice.modal;

import lombok.Data;

import java.util.List;

@Data
public class UserVO {

    private Integer id;
	private String empCode;
    private String userName;
    private String firstName;
    private String lastName;
    private String email;
    private String userPassword;
    private String userToken;
    private String message;
    private boolean isEnabled;
    private List<RoleVO> userRole;

}
