package com.lts.userservice.repository;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.SubMenu;

import org.springframework.data.ldap.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

@Repository
public interface SubMenuRepository extends ReactiveCrudRepository<SubMenu, Integer> {
	 
	Flux<SubMenu> findBySubMenuName(String subMenuName);

//	@Query("SELECT * FROM SUB_MENU WHERE fk_menu_id = :fkMenuId")
	Flux<SubMenu> findByMenuId( Integer fkMenuId);
}

