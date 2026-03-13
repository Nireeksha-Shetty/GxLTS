import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Sidebar,
  Menu,
  MenuItem,
  SubMenu,
  useProSidebar,
} from "react-pro-sidebar";
import { Link } from "react-router-dom";
import axios from "axios";
import Spinner from "../Spinner/Spinner";
import END_POINT from "../../END_POINT";

function SidebarLeft() {
  const { collapseSidebar, isCollapsed } = useProSidebar();
  const [isExpanded, setIsExpanded] = useState(true);
  const [menuData, setMenuData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [openSubmenuId, setOpenSubmenuId] = useState(null);
  const [hasFetchedData, setHasFetchedData] = useState(() => {
    return localStorage.getItem("hasFetchedData") === "true" || false;
  });
  // const isMounted = useRef(true);

  const handleSubmenuClick = (submenuId) => {
    console.log(submenuId);
    console.log(openSubmenuId);
    if (submenuId === openSubmenuId) {
      setOpenSubmenuId(null);
      setOpenSubmenuId(null);
    } else {
      setOpenSubmenuId(submenuId);
      setOpenSubmenuId(submenuId);
    }
  };

  useEffect(() => {
    const getSubMenu = () => {
      setIsLoading(true);

      axios
        .get(`${END_POINT.ltsUserURL}/api/menu/get-all-menu-by-role/${localStorage.getItem("loggedInRoleId")}`)
        .then((response) => {
          if (response.data.data !== null) {
            const groupedMenuData = groupMenuAndSubmenu(response.data.data);
            setMenuData(groupedMenuData);
            localStorage.setItem("groupedMenuData", JSON.stringify(groupedMenuData));
          }
          setIsLoading(false);
          setHasFetchedData(true);
          localStorage.setItem("hasFetchedData", "true");
        })
        .catch((error) => {
          setIsLoading(false);
          console.error("Error fetching menu data:", error);
        });
    };

    if (!hasFetchedData) {
      if (localStorage.getItem("loggedInRoleId") !== null || localStorage.getItem("loggedInRoleId") !== undefined) {
        getSubMenu();
      }
    } else {
      const storedMenuData = localStorage.getItem("groupedMenuData");
      if (storedMenuData) {
        setMenuData(JSON.parse(storedMenuData));
      }
    }
  }, [hasFetchedData]);


  const groupMenuAndSubmenu = (data) => {
    const groupedData = [];
    const menuNames = new Set(data.map((item) => item.menuName));


    for (const menuName of menuNames) {
      const menuItems = data.filter((item) => item.menuName === menuName);
      let submenuItems = [];


      if (menuItems.length > 0) {
        submenuItems = menuItems
          .filter((item) => item.subMenuName)
          .map((item) => ({
            id: item.id,
            subMenuName: item.subMenuName,
            urlName: item.urlName,
            icon: item.icon,
            subMenuOrder: item.subMenuOrder,
          }));
        submenuItems.sort((a, b) => a.subMenuOrder - b.subMenuOrder);
        submenuItems.sort((a, b) => a.subMenuOrder - b.subMenuOrder);
      }


      if (submenuItems.length === 0) {
        // No submenus, directly link to urlName
        const firstMenuItem = menuItems[0];
        groupedData.push({
          menuName,
          id: firstMenuItem.id,
          icon: firstMenuItem.icon,
          urlName: firstMenuItem.urlName,
        });
      } else {
        groupedData.push({
          menuName,
          icon: menuItems[0].icon, // Use the icon of the first submenu
          subMenu: submenuItems,
        });
      }
    }
    return groupedData;
  };

  const handleMenuItemClick = () => {
    // setOpenSubmenuId(null);
    const elementToHide = document.querySelector(".css-1l5fxv3");
    collapseSidebar(true);
    if (elementToHide) {
      elementToHide.style.setProperty("display", "none", "important");
    }
  };

  const handleOutsideClick = (e) => {
    if (e.target.closest("#page-content")) {
      collapseSidebar(true);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [isExpanded]);

  return (
    <div>
      <Sidebar
        collapsed={!isExpanded}
        className="sidebar"
        defaultCollapsed="true"
      >
        {menuData.map((menu) => (
          <Menu key={menu.menuName}>
            {menu.subMenu && menu.subMenu.length > 0 ? (
              <SubMenu
                style={{
                  fontSize: "20px",
                  height: "45px",
                  borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
                }}
                label={menu.menuName}
                icon={<i className={menu.icon}></i>}
                onClick={() => {
                  if (menu.subMenu[0].id === openSubmenuId) {
                    setOpenSubmenuId(null);
                  } 
                  
                  handleSubmenuClick(menu.subMenu[0].id);
                }}
                open={menu.subMenu[0].id === openSubmenuId}
                hide-label
                title={menu.menuName}
              >
                {menu.subMenu.map((subMenu) => (
                  <MenuItem
                    style={{
                      fontSize: "20px",
                      height: "40px",
                      borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
                    }}
                    label={subMenu.subMenuName}
                    onClick={() => handleMenuItemClick()}
                    key={subMenu.id}
                    hide-label
                    tooltipfield={subMenu.subMenuName}
                    component={<Link to={subMenu.urlName}/>}
                  >
                    <Link
                      to={subMenu.urlName}
                      style={{ textDecoration: "none",width:"inherit", color: "inherit"}}
                    >
                      {subMenu.subMenuName}
                    </Link>
                  </MenuItem>
                ))}
              </SubMenu>
            ) : (
              <MenuItem
                style={{
                  fontSize: "20px",
                  height: "45px",
                  borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
                }}
                key={menu.id}
                icon={<i className={menu.icon}></i>}
                component={menu.urlName ? <Link to={menu.urlName} /> : null}
                title={menu.menuName}
              >
                {menu.menuName}
              </MenuItem>
            )}
          </Menu>
        ))}
      </Sidebar>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default SidebarLeft;
