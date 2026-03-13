//package com.lts.userservice.domain;
//
//import lombok.Data;
//
//import java.util.List;
//
//import org.springframework.data.annotation.Id;
//import org.springframework.data.relational.core.mapping.Table;
//
//@Data
//@Table(name = "USER_PROFILE")
//public class UserProfile {
//
//    @Id
////    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Integer id;
//
//    private String empCode;
//
//    private String userName;
//
//    private String firstName;
//
//    private String lastName;
//
//    private String email;
//
//    private String userPassword;
//
//    private String userToken;
//
//    private String status;
//
//    private boolean isEnabled;
//
//    @ManyToMany
//    @JoinTable(name = "USER_ROLE", joinColumns = @JoinColumn(name = "FK_USER_ID", referencedColumnName = "id"), inverseJoinColumns = @JoinColumn(name = "FK_ROLE_ID", referencedColumnName = "id"))
//    private List<Role> userRole;
//
//}