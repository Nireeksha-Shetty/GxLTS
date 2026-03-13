package com.galaxe.lts.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.galaxe.lts.domain.SubMenu;

@Repository
public interface SubMenuRepository extends JpaRepository<SubMenu, Integer> {

	List<SubMenu> findBySubMenuName(String subMenuName);

}
