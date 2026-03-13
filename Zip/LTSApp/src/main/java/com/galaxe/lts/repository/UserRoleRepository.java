package com.galaxe.lts.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.domain.SubMenu;
import com.galaxe.lts.domain.Role;

@Repository
public interface UserRoleRepository extends JpaRepository<Role, Integer> {

}
