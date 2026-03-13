package com.lts.userservice.repository;


import com.lts.userservice.domain.Menu;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

@Repository
public interface MenuRepository extends ReactiveCrudRepository<Menu, Integer> {
	
	Flux<Menu> findByMenuName(String menuName);
	
}