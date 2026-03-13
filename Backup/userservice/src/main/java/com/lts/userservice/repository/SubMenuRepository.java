package com.lts.userservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.SubMenu;

@Repository
public interface SubMenuRepository extends JpaRepository<SubMenu, Integer> {

	List<SubMenu> findBySubMenuName(String subMenuName);

}
