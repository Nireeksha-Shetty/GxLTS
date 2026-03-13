package com.lts.userservice.repository;

import com.lts.userservice.domain.MenuConfiguration;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Mono;

public interface MenuConfigRepository extends ReactiveCrudRepository<MenuConfiguration,Integer> {

    Mono<MenuConfiguration> findByMenuName(String menuName);
}
