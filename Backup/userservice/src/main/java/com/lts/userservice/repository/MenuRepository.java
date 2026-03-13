package com.lts.userservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.Menu;

@Repository
public interface MenuRepository extends JpaRepository<Menu, Integer> {

	List<Menu> findByMenuName(String menuName);

}
