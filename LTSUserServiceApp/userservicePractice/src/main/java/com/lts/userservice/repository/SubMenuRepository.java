package com.lts.userservice.repository;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.SubMenu;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

@Repository
public interface SubMenuRepository extends ReactiveCrudRepository<SubMenu, Integer> {
	 

	Flux<SubMenu> findBySubMenuName(String subMenuName);
}