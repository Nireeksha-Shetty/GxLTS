//package com.lts.userservice.service.serviceImpl;
//
//import java.util.ArrayList;
//import java.util.Collections;
//import java.util.Comparator;
//import java.util.Date;
//import java.util.List;
//import java.util.stream.Collectors;
//
//import org.apache.logging.log4j.LogManager;
//import org.apache.logging.log4j.Logger;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import com.lts.userservice.domain.Menu;
//import com.lts.userservice.domain.SubMenu;
//import com.lts.userservice.modal.MenuVO;
//import com.lts.userservice.modal.SubMenuVO;
//import com.lts.userservice.repository.MenuRepository;
//import com.lts.userservice.repository.SubMenuRepository;
//import com.lts.userservice.service.MenuAccessService;
//import com.lts.userservice.utils.mapper.CommonMapper;
//
//
//
//@Service
//public class MenuAccessServiceImpl  implements MenuAccessService{
//
//	static final Logger log = LogManager.getLogger(MenuAccessServiceImpl.class);
//	
//	@Autowired
//	MenuRepository menuRepository;
//	
//	@Autowired
//	SubMenuRepository subMenuRepository;
//	
//	@Autowired
//	CommonMapper commonMapper;
//	
//	/**
//	 * Create new menu
//	 */
//	@Override
//	public MenuVO createMenu(MenuVO menuVO, String userName) {
//		log.debug("MenuAccessServiceImpl : createMenu Start");
//		
//		if (menuRepository.findByMenuName(menuVO.getMenuName()).size() == 0) {
//			Menu menu = commonMapper.mapFromMenuVO(menuVO);
//			menu.setCreatedBy(userName);
//			menu.setLastModifiedBy(userName);
//			menu.setCreationDate(new Date());
//			menu.setLastModifiedDate(new Date());
//			menu.setEnabled(true);
//			menu.setMenuRole(menuVO.getMenuRole());
//			menu.setSubMenu(menuVO.getSubMenu());
//			menuRepository.save(menu);
//			menuVO.setMessage("Menu created successfully");
//		} else {
//			menuVO.setMessage("Menu already exists");
//		}
//		
//		log.debug("MenuAccessServiceImpl : createMenu End");		
//		return menuVO;
//	}
//	
//	/**
//	 * Create new submenu
//	 */
//	@Override
//	public SubMenuVO createSubMenu(SubMenuVO subMenuVO, String userName) {
//		log.debug("MenuAccessServiceImpl : createSubMenu Start");
//		
//		if (subMenuRepository.findBySubMenuName(subMenuVO.getSubMenuName()).size() == 0) {
//			SubMenu subMenu = commonMapper.mapFromSubMenuVO(subMenuVO);
//			subMenu.setCreatedBy(userName);
//			subMenu.setLastModifiedBy(userName);
//			subMenu.setCreationDate(new Date());
//			subMenu.setLastModifiedDate(new Date());
//			subMenu.setEnabled(true);
//			subMenu.setSubMenuRole(subMenuVO.getSubMenuRole());
//			subMenuRepository.save(subMenu);
//			subMenuVO.setMessage("Submenu created successfully");
//		} else {
//			subMenuVO.setMessage("Submenu already exists");
//		}
//		
//		log.debug("MenuAccessServiceImpl : createSubMenu End");		
//		return subMenuVO;
//	}
//
//	/**
//	 * Get all menu details
//	 */
//	@Override
//	public List<Menu> getAllMenuDetails() {
//		log.debug("MenuAccessServiceImpl : getAllMenuDetails Start");
//		
//		List<Menu> menuList = menuRepository.findAll();
//		Collections.sort(menuList, new Comparator<Menu>() {
//			@Override
//			public int compare(Menu menu1, Menu menu2) {
//				return menu1.getId().compareTo(menu2.getId());
//			}
//		});
//
//		log.debug("MenuAccessServiceImpl : getAllMenuDetails End");		
//		return menuList;
//	}
//
//	/**
//	 * Get all submenu details
//	 */
//	@Override
//	public List<SubMenu> getAllSubMenuDetails() {	
//		log.debug("MenuAccessServiceImpl : getAllSubMenuDetails Start");
//
//		List<SubMenu> subMenuList = subMenuRepository.findAll();
//		Collections.sort(subMenuList, new Comparator<SubMenu>() {
//			@Override
//			public int compare(SubMenu subMenu1, SubMenu subMenu2) {
//				return subMenu1.getId().compareTo(subMenu2.getId());
//			}
//		});
//
//		log.debug("MenuAccessServiceImpl : getAllSubMenuDetails End");
//		return subMenuList;
//	}
//
//	/**
//	 * Get all menu details based on user role
//	 */
//	@Override
//	public List<MenuVO> getAllMenuByUserRole(String userRole) {
//		log.debug("MenuAccessServiceImpl : getAllMenuByUserRole Start");
//		
//		List<Menu> menuList = menuRepository.findAll();
//		List<MenuVO> filteredMenuList = menuList.stream().filter(Menu::isEnabled)
//				.filter(menu -> menu.getMenuRole().stream().anyMatch(role -> role.getRoleName().equals(userRole)))
//				.peek(menu -> {
//					List<SubMenu> filteredSubMenu = menu.getSubMenu().stream().filter(SubMenu::isEnabled)
//							.filter(subMenu -> subMenu.getSubMenuRole().stream()
//									.anyMatch(role -> role.getRoleName().equals(userRole)))
//							.sorted(Comparator.comparingInt(SubMenu::getId)).collect(Collectors.toList());
//					menu.setSubMenu(filteredSubMenu);
//				}).map(commonMapper::mapFromMenuBO).collect(Collectors.toList());
//		
//		log.debug("MenuAccessServiceImpl : getAllMenuByUserRole End");
//		return filteredMenuList;
//	}
//
//@Override
//	public List<SubMenuVO> createSubMenuList(List<SubMenuVO> subMenuVos, String userName) {
//	    log.debug("MenuAccessServiceImpl : createSubMenuList Start");
//
//	    List<SubMenuVO> result = new ArrayList<>();
//
//	    for (SubMenuVO subMenuVO : subMenuVos) {
//	        if (subMenuRepository.findBySubMenuName(subMenuVO.getSubMenuName()).isEmpty()) {
//	            SubMenu subMenu = commonMapper.mapFromSubMenuVO(subMenuVO);
//	            subMenu.setCreatedBy(userName);
//	            subMenu.setLastModifiedBy(userName);
//	            subMenu.setCreationDate(new Date());
//	            subMenu.setLastModifiedDate(new Date());
//	            subMenu.setEnabled(true);
//	            subMenu.setSubMenuRole(subMenuVO.getSubMenuRole());
//	            subMenuRepository.save(subMenu);
//	            subMenuVO.setMessage("Submenu created successfully");
//	            result.add(subMenuVO);
//	        } else {
//	            subMenuVO.setMessage("Submenu already exists");
//	            result.add(subMenuVO);
//	        }
//	    }
//
//	    log.debug("MenuAccessServiceImpl : createSubMenuList End");
//	    return result;
//	}
//
////	@Override
////	public List<MenuVO> getAllSubMenuByUserRole(String userRole) {
////		// TODO Auto-generated method stub
////		return null;
////	}
//
//}
//

package com.lts.userservice.service.serviceImpl;

import com.lts.userservice.domain.Menu;
import com.lts.userservice.domain.MenuRole;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.domain.SubMenuRole;
import com.lts.userservice.modal.MenuVO;
import com.lts.userservice.modal.RoleVO;
import com.lts.userservice.modal.SubMenuVO;
import com.lts.userservice.repository.MenuRepository;
import com.lts.userservice.repository.MenuRoleRepository;
import com.lts.userservice.repository.RoleRepository;
//import com.lts.userservice.repository.RoleRepository;
import com.lts.userservice.repository.SubMenuRepository;
import com.lts.userservice.repository.SubMenuRoleRepository;
import com.lts.userservice.service.MenuAccessService;
import com.lts.userservice.utils.mapper.CommonMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MenuAccessServiceImpl implements MenuAccessService {
	

	@Autowired
	MenuRepository menuRepository;

	@Autowired
	SubMenuRepository subMenuRepository;
	
	@Autowired
	RoleRepository roleRepository;
	
	@Autowired
	MenuRoleRepository menuRoleRepository;
	
	@Autowired
	SubMenuRoleRepository subMenuRoleRepository;

//    @Autowired
//    RoleRepository roleRepository;

	@Autowired
	CommonMapper commonMapper;

//	@Override
//	public Mono<MenuVO> createMenu(MenuVO menuVO, String userName) {
//		System.out.println(menuVO);
////		System.out.println(menuRepository.findByMenuName(menuVO.getMenuName()));
//		return menuRepository.findByMenuName(menuVO.getMenuName()) .doOnNext(result -> System.out.println("Found in findByMenuName: " + result)).collectList().flatMap(existingMenus -> {
//			System.out.println(existingMenus);
//			if (existingMenus.isEmpty()) {
//				System.out.println("entered");
//				Menu menu = commonMapper.mapFromMenuVO(menuVO);
//				System.out.println(menu);
////                        menu.setCreatedBy(userName);
////                        menu.setLastModifiedBy(userName);
////                        menu.setCreationDate(new Date());
////                        menu.setLastModifiedDate(new Date());
//				menu.setEnabled(true);
//				menu.setMenuRole(menuVO.getMenuRole());
//				return menuRepository.save(menu).map(savedMenu -> {
//					menuVO.setMessage("Menu created successfully");
//					return menuVO;
//				});
//			} else {
//				menuVO.setMessage("Menu already exists");
//				return Mono.just(menuVO);
//			}
//		});
//	}
	
//	@Override
//	public Mono<MenuVO> createMenu(MenuVO menuVO, String userName) {
//	    System.out.println(menuVO);
//
//	    return menuRepository.findByMenuName(menuVO.getMenuName())
//	        .collectList()  // Collect the Flux<Menu> into a List<Menu>
//	        .flatMap(existingMenus -> {
//	            if (existingMenus.isEmpty()) {
//	                // Menu does not exist, perform your logic here
//	                // Create and save the Menu, then return the corresponding MenuVO
//	                Menu menu = commonMapper.mapFromMenuVO(menuVO);
//	                // Perform menu creation and return the corresponding MenuVO
//	                // ...
//	                // For demonstration purposes, we'll create a placeholder MenuVO
//	                MenuVO createdMenuVO = new MenuVO();
//	                createdMenuVO.setMessage("Menu created successfully");
//	                return Mono.just(createdMenuVO);
//	            } else {
//	                // Menu already exists, return an appropriate response
//	                menuVO.setMessage("Menu already exists");
//	                return Mono.just(menuVO);
//	            }
//	        });
//	}
	
	
	//working
//	public Mono<MenuVO> createMenu(MenuVO menuVO, String userName) {
//	    return menuRepository.findByMenuName(menuVO.getMenuName())
//	            .collectList()
//	            .flatMap(existingMenus -> {
//	                if (existingMenus.isEmpty()) {
//	                    // Menu does not exist, perform your logic here
//
//	                    // Create a Menu entity from MenuVO
//	                    Menu menu = commonMapper.mapFromMenuVO(menuVO);
//	                    menu.setEnabled(true);
//
//	                   
//
//	                    // Save the Menu entity
//	                    return menuRepository.save(menu)
//	                            .map(savedMenu -> {
//	                                // After saving, you can map it back to a MenuVO if needed
//	                                MenuVO createdMenuVO = commonMapper.mapToMenuVO(savedMenu);
//	                                createdMenuVO.setMessage("Menu created successfully");
//	                                return createdMenuVO;
//	                            });
//	                } else {
//	                    // Menu already exists, return an appropriate response
//	                    menuVO.setMessage("Menu already exists");
//	                    return Mono.just(menuVO);
//	                }
//	            });
//	}
	
	   public Mono<MenuVO> createMenu(MenuVO menuVO, String userName) {
	        return menuRepository.findByMenuName(menuVO.getMenuName())
	                .collectList()
	                .flatMap(existingMenus -> {
	                    if (existingMenus.isEmpty()) {
	                        // Menu does not exist, perform your logic here

	                        // Create a Menu entity from MenuVO
	                        Menu menu = commonMapper.mapFromMenuVO(menuVO);
	                        menu.setEnabled(true);
	                        System.out.println("jj"+ menuVO.getMenuRole());
	                        // Map and save the many-to-many relationship between Menu and Role
	                        return saveMenuWithRoles(menu, menuVO.getMenuRole())
	                                .map(savedMenu -> {
	                                    // After saving, you can map it back to a MenuVO if needed
	                                    MenuVO createdMenuVO = commonMapper.mapToMenuVO(savedMenu);
	                                    createdMenuVO.setMessage("Menu created successfully");
	                                    return createdMenuVO;
	                                });
	                    } else {
	                        // Menu already exists, return an appropriate response
	                        menuVO.setMessage("Menu already exists");
	                        return Mono.just(menuVO);
	                    }
	                });
	    }
	   
	   private Mono<Menu> saveMenuWithRoles(Menu menu, Flux<Role> roleVOList) {
		    return menuRepository.save(menu) // Step 1: Save the Menu without an ID
		        .flatMap(savedMenu -> {
		            // Now you have the generated ID in savedMenu
		            return roleVOList.flatMap(roleVO -> {
		                // Create and save the relationship between Menu and Role
		                MenuRole menuRole = new MenuRole(savedMenu.getId(), roleVO.getId());
		                return menuRoleRepository.save(menuRole);
		            }).collectList()
		              .map(roleRoles -> savedMenu); // Return the saved Menu with updated roles
		        });
		}
	   
//	   private Mono<Menu> saveMenuWithRoles(Menu menu, Flux<Role> roleVOList) {
//		    System.out.println("jj" + roleVOList);
//		    return roleVOList
//		        .flatMapSequential(roleVO -> {
//		            // Create and save the relationship between Menu and Role
//		            MenuRole menuRole = new MenuRole(menu.getId(), roleVO.getId());
//		            return (Mono<MenuRole>) menuRoleRepository.save(menuRole); // Explicitly cast
//		        })
//		        .then(menuRepository.save(menu));
//		}
	
//	@Override
//	public Mono<MenuVO> createMenu(MenuVO menuVO, String userName) {
//	    System.out.println(menuVO);
//
//
//	    menuRepository.findByMenuName(menuVO.getMenuName())
//	        .doOnNext(result -> {
//	            System.out.println("Found in findByMenuName: " + result);
//	        })
////	        .collectList()
////	        .flatMap(existingMenus -> {
////	            System.out.println(existingMenus);
////	            if (existingMenus.isEmpty()) {
////	                System.out.println("entered");
////	                Menu menu = commonMapper.mapFromMenuVO(menuVO);
////	                System.out.println(menu);
////	                
////	                // Add more logging to verify menu data
////	                
////	                menu.setEnabled(true);
////	                menu.setMenuRole(menuVO.getMenuRole());
////	                return menuRepository.save(menu).map(savedMenu -> {
////	                    menuVO.setMessage("Menu created successfully");
////	                    return menuVO;
////	                });
////	            } else {
////	                menuVO.setMessage("Menu already exists");
////	                return Mono.just(menuVO);
////	            }
////	        })
//	        .subscribe(); // Subscribe to trigger the flow
//
//	    // You may return a placeholder response or continue with other operations here
//	    return Mono.empty(); // Replace with your actual response logic
//	}

//	@Override
//	public Mono<SubMenuVO> createSubMenu(SubMenuVO subMenuVO, String userName) {
//		return subMenuRepository.findBySubMenuName(subMenuVO.getSubMenuName()).collectList()
//				.flatMap(existingSubMenus -> {
//					if (existingSubMenus.isEmpty()) {
//						SubMenu subMenu = commonMapper.mapFromSubMenuVO(subMenuVO);
////                        subMenu.setCreatedBy(userName);
////                        subMenu.setLastModifiedBy(userName);
////                        subMenu.setCreationDate(new Date());
////                        subMenu.setLastModifiedDate(new Date());
//						subMenu.setEnabled(true);
//						subMenu.setSubMenuRole(subMenuVO.getSubMenuRole());
//						return subMenuRepository.save(subMenu).map(savedSubMenu -> {
//							subMenuVO.setMessage("Submenu created successfully");
//							return subMenuVO;
//						});
//					} else {
//						subMenuVO.setMessage("Submenu already exists");
//						return Mono.just(subMenuVO);
//					}
//				});
//	}
	   
	   public Mono<SubMenuVO> createSubMenu(SubMenuVO subMenuVO, String userName) {
		    // Check if the submenu already exists
		    return subMenuRepository.findBySubMenuName(subMenuVO.getSubMenuName())
		            .collectList()
		            .flatMap(existingSubMenus -> {
		                if (existingSubMenus.isEmpty()) {
		                    // Submenu does not exist, perform your logic here

		                    // Create a SubMenu entity from SubMenuVO
		                    SubMenu subMenu = commonMapper.mapFromSubMenuVO(subMenuVO);
		                    subMenu.setEnabled(true);

		                    // Map and save the many-to-many relationship between SubMenu and Role
		                    return saveSubMenuWithRoles(subMenu, subMenuVO.getSubMenuRole())
		                            .map(savedSubMenu -> {
		                                // After saving, you can map it back to a SubMenuVO if needed
		                                SubMenuVO createdSubMenuVO = commonMapper.mapToSubMenuVO(savedSubMenu);
		                                createdSubMenuVO.setMessage("SubMenu created successfully");
		                                return createdSubMenuVO;
		                            });
		                } else {
		                    // Submenu already exists, return an appropriate response
		                    subMenuVO.setMessage("SubMenu already exists");
		                    return Mono.just(subMenuVO);
		                }
		            });
		}
	   
	   private Mono<SubMenu> saveSubMenuWithRoles(SubMenu subMenu, Flux<Role> roleVOList) {
		    return Mono.just(subMenu.getMenu()) // Convert Menu to a Mono<Menu>
		            .flatMap(menu -> {
		                subMenu.setMenu(menu); // Set the Menu for the SubMenu

		                return subMenuRepository.save(subMenu); // Save the SubMenu
		            });
		}
	   
//	   private Mono<SubMenu> saveSubMenuWithRoles(SubMenu subMenu, Flux<Role> roleVOList) {
//		    return Mono.just(subMenu.getMenu()) // Convert Menu to a Mono<Menu>
//		            .flatMap(menu -> {
//		                subMenu.setMenu(menu); // Set the Menu for the SubMenu
//
//		                return subMenuRepository.save(subMenu) // Step 1: Save the SubMenu with the associated Menu
//		                        .flatMap(savedSubMenu -> {
//		                            // Now you have the generated ID in savedSubMenu
//		                            return roleVOList.flatMap(roleVO -> {
//		                                // Create and save the relationship between SubMenu and Role
//		                                SubMenuRole subMenuRole = new SubMenuRole(savedSubMenu.getId(), roleVO.getId());
//		                                return subMenuRoleRepository.save(subMenuRole);
//		                            }).collectList()
//		                              .map(savedRoles -> savedSubMenu); // Return the saved SubMenu with updated roles
//		                        });
//		            });
//		}

//	@Override
//	public Flux<Menu> getAllMenuDetails() {
//		return menuRepository.findAll().sort((menu1, menu2) -> menu1.getId().compareTo(menu2.getId()));
//	}
	
//	public Flux<MenuVO> getAllMenuDetails() {
//	    return menuRepository.findAll()
//	            .flatMap(menu -> {
//	                Flux<MenuRole> menuRoles = menuRoleRepository.findByFkMenuId(menu.getId());
//	                
//	                Flux<Role> roles = menuRoles.flatMap(menuRole -> roleRepository.findById(menuRole.getFkRoleId()));
//	                menu.setMenuRole(roles);
//	                System.out.println(roles);
//	                roles.subscribe(role -> {
//	                    // Print each emitted role
//	                    System.out.println(role);
//	                });
//	                // Set the menuRole Flux in Menu and return the modified Menu
//	                
//	                MenuVO menuVO = commonMapper.mapToMenuVO(menu);
//	                System.out.println(menuVO);
//	                return Mono.just(menuVO);
//	            });
//	}
	
	public Flux<MenuVO> getAllMenuDetails() {
	    return menuRepository.findAll()
	            .flatMap(menu -> {
	                Flux<MenuRole> menuRoles = menuRoleRepository.findByFkMenuId(menu.getId());
	                Flux<Role> roles = menuRoles.flatMap(menuRole -> roleRepository.findById(menuRole.getFkRoleId()));

	                return roles.collectList()
	                        .map(roleList -> {
	                            menu.setMenuRole(Flux.fromIterable(roleList));
	                            MenuVO menuVO = commonMapper.mapToMenuVO(menu);// Convert the list to a Flux
	                            return menuVO;
	                        });
	            });
	}
	
//	public Mono<MenuVO> getMenuDetailsWithRoles(int menuId) {
//	    return menuRepository.findById(menuId)
//	        .flatMap(menu -> {
//	            Flux<Role> menuRoles = menuRoleRepository.findByFkMenuId(menu.getId());
//	            return menuRoles.collectList().map(roleList -> {
//	                menu.setMenuRole(roleList);
//	                MenuVO menuVO = commonMapper.mapToMenuVO(menu);
//	                return menuVO;
//	            });
//	        });
//	}

//	 public Flux<Menu> getAllMenuDetails() {
//	        Flux<Menu> menusWithRoles = menuRepository.findAll()
//	                .sort(Comparator.comparing(Menu::getId))
//	                .flatMap(menu -> {
//	                    Flux<Role> roles = roleRepository.findRolesByMenuId(menu.getId());
//	                    return menu.withMenuRoles(roles);
//	                });
//
//	        return menusWithRoles;
//	    }
	 
//	@Override
//	public Flux<SubMenu> getAllSubMenuDetails() {
//		return subMenuRepository.findAll().sort((subMenu1, subMenu2) -> subMenu1.getId().compareTo(subMenu2.getId()));
//	}
	
	
	public Flux<SubMenuVO> getAllSubMenuDetails() {
	    return subMenuRepository.findAll()
	            .flatMap(subMenu -> {
	                Flux<SubMenuRole> menuRoles = subMenuRoleRepository.findByFkSubMenuId(subMenu.getId());
	                Flux<Role> roles = menuRoles.flatMap(menuRole -> roleRepository.findById(menuRole.getFkRoleId()));

	                return roles.collectList()
	                        .map(roleList -> {
	                            subMenu.setSubMenuRole(Flux.fromIterable(roleList));
	                            SubMenuVO subMenuVO = commonMapper.mapToSubMenuVO(subMenu);
	                            return subMenuVO; // Return the SubMenu itself, not SubMenuVO
	                        });
	            });
	}
//
//    @Override
//    public Flux<MenuVO> getAllMenuByUserRole(String userRole) {
//    	Mono<Role> role = roleRepository.findByRoleName(userRole);
//    	  Flux<MenuRole> menuRoles = menuRoleRepository.findByFkRoleId(role.getId());
//    	  Flux<Menu> menu = menuRoles.flatMap(menuRole -> { return menuRepository.findById(menuRole.getFkMenuId());});
//    	
//    	  menu.flatMap(menu1 -> {
//    		  Flux<SubMenuRole> subMenuRoles = subMenuRoleRepository.findByFkRoleId(role.getId());
//        	  Flux<SubMenu> subMenu = subMenuRoles.flatMap(subMenuRole -> { return subMenuRepository.findById(subMenuRole.getFkSubMenuId());});
//    		  return subMenu.collectList()
//                      .map(subMenuList -> {
//                    	  menu1.setSubMenu(Flux.fromIterable(subMenuList));
//                          MenuVO menuVO = commonMapper.mapToMenuVO(menu1);
//                          return menuVO; // Return the SubMenu itself, not SubMenuVO
//                      });
//    	  });
//    	
//    }
	
	@Override
	public Flux<MenuVO> getAllMenuByUserRole(String userRole) {
	    return roleRepository.findByRoleName(userRole)
	        .flatMapMany(role -> {
		            Flux<MenuRole> menuRoles = menuRoleRepository.findByFkRoleId(role.getId());
		            menuRoles = menuRoles.doOnNext(menuRole -> {
		                System.out.println("MenuRole: " + menuRole);
		            });
	            return menuRoles.flatMap(menuRole -> menuRepository.findById(menuRole.getFkMenuId()))
	                .flatMap(menu -> {
	                    Flux<SubMenuRole> subMenuRoles = subMenuRoleRepository.findByFkRoleId(role.getId());
	                    return subMenuRoles.flatMap(subMenuRole -> subMenuRepository.findById(subMenuRole.getFkSubMenuId()))
	                        .collectList()
	                        .map(subMenuList -> {
	                            menu.setSubMenu(Flux.fromIterable(subMenuList));
	                            MenuVO menuVO = commonMapper.mapToMenuVO(menu);
	                            return menuVO;
	                        });
	                });
	        });
	}
    
    
//    @Override
//    public Flux<MenuVO> getAllMenuByUserRole(String userRole) {
//        return menuRepository.findAll()
//                .filter(Menu::isEnabled)
//                .filter(menu -> menu.getMenuRole().toStream().anyMatch(role -> role.getRoleName().equals(userRole)))
//                .flatMap(menu -> {
//                    List<SubMenu> filteredSubMenu = menu.getSubMenu().toStream()
//                            .filter(SubMenu::isEnabled)
//                            .filter(subMenu -> subMenu.getSubMenuRole().toStream()
//                                    .anyMatch(role -> role.getRoleName().equals(userRole)))
//                            .sorted((subMenu1, subMenu2) -> subMenu1.getId().compareTo(subMenu2.getId()))
//                            .collect(Collectors.toList());
//                    menu.setSubMenu(filteredSubMenu);
//                    return Mono.just(commonMapper.mapFromMenuBO(menu));
//                });
//    }

//    @Override
//    public Flux<MenuVO> getAllMenuByUserRole(String userRole) {
//        return menuRepository.findAll()
//                .filter(Menu::isEnabled)
//                .filter(menu -> menu.getMenuRole().stream().anyMatch(role -> role.getRoleName().equals(userRole)))
//                .flatMap(menu -> {
//                    List<SubMenu> filteredSubMenu = menu.getSubMenu().stream()
//                            .filter(SubMenu::isEnabled)
//                            .filter(subMenu -> subMenu.getSubMenuRole().stream()
//                                    .anyMatch(role -> role.getRoleName().equals(userRole)))
//                            .sorted((subMenu1, subMenu2) -> subMenu1.getId().compareTo(subMenu2.getId()))
//                            .collect(Collectors.toList());
//                    menu.setSubMenu(filteredSubMenu);
//                    return Mono.just(commonMapper.mapFromMenuBO(menu));
//                });
//    }

//    public Flux<MenuVO> getAllMenuByUserRole(String userRole) {
//        return menuRepository.findAll()
//                .filter(menu -> menu.isEnabled())
//                .filter(menu -> menu.getMenuRole().any(role -> role.getRoleName().equals(userRole)))
//                .flatMap(menu -> {
//                    return Flux.fromIterable(menu.getSubMenu())
//                            .filter(subMenu -> subMenu.isEnabled())
//                            .filter(subMenu -> subMenu.getSubMenuRole().any(role -> role.getRoleName().equals(userRole)))
//                            .collectList()
//                            .map(filteredSubMenuList -> {
//                                menu.setSubMenu(filteredSubMenuList);
//                                return commonMapper.mapFromMenuBO(menu);
//                            });
//                });
//    }

	@Override
	public Flux<SubMenuVO> createSubMenuList(List<SubMenuVO> subMenuVos, String userName) {
		List<Mono<SubMenuVO>> result = new ArrayList<>();

		for (SubMenuVO subMenuVO : subMenuVos) {
			result.add(subMenuRepository.findBySubMenuName(subMenuVO.getSubMenuName()).collectList()
					.flatMap(existingSubMenus -> {
						if (existingSubMenus.isEmpty()) {
							SubMenu subMenu = commonMapper.mapFromSubMenuVO(subMenuVO);
//                            subMenu.setCreatedBy(userName);
//                            subMenu.setLastModifiedBy(userName);
//                            subMenu.setCreationDate(new Date());
//                            subMenu.setLastModifiedDate(new Date());
							subMenu.setEnabled(true);
							subMenu.setSubMenuRole(subMenuVO.getSubMenuRole());
							return subMenuRepository.save(subMenu).map(savedSubMenu -> {
								subMenuVO.setMessage("Submenu created successfully");
								return subMenuVO;
							});
						} else {
							subMenuVO.setMessage("Submenu already exists");
							return Mono.just(subMenuVO);
						}
					}));
		}

		return Flux.merge(result);
	}

//	@Override
//	public Flux<MenuVO> getAllMenuByUserRole(String userRole) {
//		// TODO Auto-generated method stub
//		return null;
//	}


//    @Override
//    public Flux<RoleVO> getRolesByMenuId(Integer menuId) {
//        return roleRepository.findRolesByMenuId(menuId)
//                .flatMap(role -> {
//                    RoleVO roleVO = commonMapper.mapFromRole(role);
//                    roleVO.setMenus(role.getMenus());
//                    roleVO.setSubMenus(role.getSubMenus());
//                    return Mono.just(roleVO);
//                });
//    }
//
//    @Override
//    public Flux<RoleVO> getRolesBySubMenuId(Integer subMenuId) {
//        return roleRepository.findRolesBySubMenuId(subMenuId)
//                .flatMap(role -> {
//                    RoleVO roleVO = commonMapper.mapFromRole(role);
//                    roleVO.setMenus(role.getMenus());
//                    roleVO.setSubMenus(role.getSubMenus());
//                    return Mono.just(roleVO);
//                });
//    }
}
