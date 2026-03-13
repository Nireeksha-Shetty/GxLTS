package com.lts.userservice.controller;
//
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.CrossOrigin;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//import com.lts.userservice.modal.MenuVO;
//import com.lts.userservice.modal.SubMenuVO;
//import com.lts.userservice.service.MenuAccessService;
//
//import java.util.List;
//
//import org.apache.logging.log4j.LogManager;
//import org.apache.logging.log4j.Logger;
//
//@RestController
//@RequestMapping("/menu")
//@CrossOrigin("*")
//public class MenuAccessController {
//	
//	static final Logger log = LogManager.getLogger(MenuAccessController.class);
//	
//	@Autowired
//	MenuAccessService menuService;
//
//	
//	@PostMapping("/addMenu/{userName}")
//	public ResponseEntity<Object> createMenu(@RequestBody MenuVO menuVO, @PathVariable("userName") String userName) {
//		log.debug("MenuAccessController : createMenu Start");
//		
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(menuService.createMenu(menuVO, userName), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("MenuAccessController : createMenu End");
//		return responseEntity;
//	}
//
//
//	@PostMapping("/addSubMenu/{userName}")
//	public ResponseEntity<Object> createSubMenu(@RequestBody SubMenuVO subMenuVO, @PathVariable("userName") String userName) {
//		log.debug("MenuAccessController : createSubMenu Start");
//		
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(menuService.createSubMenu(subMenuVO, userName), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("MenuAccessController : createSubMenu End");
//		return responseEntity;
//	}
//
//	
//	@GetMapping("/getAllMenuDetails")
//	public ResponseEntity<Object> getAllMenuDetails() {
//		log.debug("MenuAccessController : getAllMenuDetails Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(menuService.getAllMenuDetails(), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("MenuAccessController : getAllMenuDetails End");
//		return responseEntity;
//	}
//	
//	
//	@GetMapping("/getAllSubMenuDetails")
//	public ResponseEntity<Object> getAllSubMenuDetails() {
//		log.debug("MenuAccessController : getAllSubMenuDetails Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(menuService.getAllSubMenuDetails(), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("MenuAccessController : getAllSubMenuDetails End");
//		return responseEntity;
//	}
//
//	
//	@GetMapping("/getAllMenuDetailsByRole/{userRole}")
//	public ResponseEntity<Object> getAllMenuDetailsByRole(@PathVariable("userRole") String userRole) {
//		log.debug("MenuAccessController : getAllMenuDetailsByRole Start");
//
//		ResponseEntity<Object> responseEntity = null;
//		try {
//			responseEntity = new ResponseEntity<>(menuService.getAllMenuByUserRole(userRole), HttpStatus.OK);
//		} catch (Exception e) {
//			responseEntity = new ResponseEntity<>(e, HttpStatus.OK);
//		}
//		
//		log.debug("MenuAccessController : getAllMenuDetailsByRole End");
//		return responseEntity;
//	}
//	
//	@PostMapping("/addSubMenuList/{userName}")
//	public ResponseEntity<Object> createSubMenuList(
//	    @RequestBody List<SubMenuVO> subMenuVOList,
//	    @PathVariable("userName") String userName) {
//	    log.debug("MenuAccessController : createSubMenuList Start");
//
//	    ResponseEntity<Object> responseEntity = null;
//	    try {
//	        List<SubMenuVO> result = menuService.createSubMenuList(subMenuVOList, userName);
//	        responseEntity = new ResponseEntity<>(result, HttpStatus.OK);
//	    } catch (Exception e) {
//	        responseEntity = new ResponseEntity<>(e, HttpStatus.INTERNAL_SERVER_ERROR);
//	    }
//
//	    log.debug("MenuAccessController : createSubMenuList End");
//	    return responseEntity;
//	}
//
//
//
//}
//

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.service.MenuAccessService;

import java.util.Collections;
import java.util.List;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@RestController
@RequestMapping("/menu")
@CrossOrigin("*")
public class MenuAccessController {

    static final Logger log = LogManager.getLogger(MenuAccessController.class);

    @Autowired
    MenuAccessService menuService;
    

    @PostMapping("/addMenu/{userName}")
    public Mono<ResponseEntity<MenuVO>> createMenu(@RequestBody Mono<MenuVO> menuVOMono, @PathVariable("userName") String userName) {
        log.debug("MenuAccessController : createMenu Start");
        System.out.println("hi"+menuVOMono);
        return menuVOMono
                .flatMap(menuVO -> menuService.createMenu(menuVO, userName)
                        .map(menu -> ResponseEntity.ok(menu))
                        .defaultIfEmpty(ResponseEntity.notFound().build()))
//                        .onErrorResume(e -> {
//                            // Handle error here
//                            return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build());
//                        }))
                .doFinally(signal -> log.debug("MenuAccessController : createMenu End"));
    }
    
   

	@PostMapping("/addSubMenu/{userName}")
	public Mono<ResponseEntity<SubMenuVO>> createSubMenu(@RequestBody Mono<SubMenuVO> subMenuVOMono, @PathVariable("userName") String userName) {
	    log.debug("MenuAccessController : createSubMenu Start");

	    return subMenuVOMono
	            .flatMap(subMenuVO -> menuService.createSubMenu(subMenuVO, userName)
	                    .map(subMenu -> new ResponseEntity<>(subMenu, HttpStatus.OK))
	                    .onErrorResume(e -> Mono.just(new ResponseEntity<>(subMenuVO, HttpStatus.INTERNAL_SERVER_ERROR))))
	            .doFinally(signal -> log.debug("MenuAccessController : createSubMenu End"));
	}

    
    @GetMapping("/getAllMenuDetails")
    public Mono<ResponseEntity<List<MenuVO>>> getAllMenuDetails() {
        log.debug("MenuAccessController : getAllMenuDetails Start");

        return menuService.getAllMenuDetails()
                .collectList()
                .map(menuList -> new ResponseEntity<>(menuList, HttpStatus.OK))
                .onErrorResume(e -> Mono.just(new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR)))
                .doFinally(signal -> log.debug("MenuAccessController : getAllMenuDetails End"));
    }

    @GetMapping("/getAllSubMenuDetails")
    public Mono<ResponseEntity<List<SubMenuVO>>> getAllSubMenuDetails() {
        log.debug("MenuAccessController : getAllSubMenuDetails Start");

        return menuService.getAllSubMenuDetails()
                .collectList()
                .map(subMenuList -> new ResponseEntity<>(subMenuList, HttpStatus.OK))
                .onErrorResume(e -> {
                    List<SubMenuVO> emptyList = Collections.emptyList();
                    return Mono.just(new ResponseEntity<>(emptyList, HttpStatus.INTERNAL_SERVER_ERROR));
                })
                .doFinally(signal -> log.debug("MenuAccessController : getAllSubMenuDetails End"));
    }

//
//
    @GetMapping("/getAllMenuDetailsByRole/{userRole}")
    public Mono<ResponseEntity<List<MenuVO>>> getAllMenuDetailsByRole(@PathVariable("userRole") String userRole) {
        log.debug("MenuAccessController : getAllMenuDetailsByRole Start");

        return menuService.getAllMenuByUserRole(userRole)
                .collectList()
                .map(menuVOList -> new ResponseEntity<>(menuVOList, HttpStatus.OK))
                .onErrorResume(e -> {
                    // Handle the error and return an appropriate error response
                    log.error("An error occurred while fetching menu details: {}", e.getMessage());
                    return Mono.just(new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR));
                })
                .doFinally(signal -> log.debug("MenuAccessController : getAllMenuDetailsByRole End"));
    }

    @PostMapping("/addSubMenuList/{userName}")
    public Mono<ResponseEntity<List<SubMenuVO>>> createSubMenuList(
        @RequestBody List<SubMenuVO> subMenuVOList,
        @PathVariable("userName") String userName) {
        log.debug("MenuAccessController : createSubMenuList Start");

        return Flux.fromIterable(subMenuVOList)
                .flatMap(subMenuVO -> menuService.createSubMenu(subMenuVO, userName))
                .collectList()
                .map(subMenuVOs -> new ResponseEntity<>(subMenuVOs, HttpStatus.OK))
                .onErrorResume(e -> {
                    List<SubMenuVO> emptyList = Collections.emptyList();
                    return Mono.just(new ResponseEntity<>(emptyList, HttpStatus.INTERNAL_SERVER_ERROR));
                })
                .doFinally(signal -> log.debug("MenuAccessController : createSubMenuList End"));
    }
}
