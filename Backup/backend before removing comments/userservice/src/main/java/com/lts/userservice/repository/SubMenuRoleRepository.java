package com.lts.userservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;

import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.SubMenuRole;

import reactor.core.publisher.Flux;

@Repository
public interface SubMenuRoleRepository extends ReactiveCrudRepository<SubMenuRole, Integer> {
	
	Flux<SubMenuRole> findByFkSubMenuId(Integer fkSubMenuId);

	Flux<SubMenuRole> findByFkRoleId(Integer id);
}
