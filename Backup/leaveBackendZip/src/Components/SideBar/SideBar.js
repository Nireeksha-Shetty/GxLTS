import React, { useEffect, useState } from "react";
import {
  Sidebar,
  Menu,
  MenuItem,
  SubMenu,
  useProSidebar,
} from "react-pro-sidebar";
import { Link } from "react-router-dom";
import PerfectScrollbar from "react-perfect-scrollbar";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";
// import axios from "axios";
import { saveAs } from "file-saver";
import Spinner from "../Spinner/Spinner";

function SidebarLeft() {
  const { collapseSidebar, isCollapsed } = useProSidebar();
  const [isExpanded, setIsExpanded] = useState(true);
  const [menuData, setMenuData] = useState([]);
  const [isSubmenuOpen, setIsSubmenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [openSubmenuId, setOpenSubmenuId] = useState(null);

  const handleSubmenuClick = (submenuId) => {
    if (submenuId === openSubmenuId) {
      setOpenSubmenuId(null); 
    } else {
      setOpenSubmenuId(submenuId); 
    }
  };

  const toggleSubmenu = () => {
    setIsSubmenuOpen(!isSubmenuOpen);
    const elementToHide = document.querySelector(".css-1l5fxv3");

    // Check if the element exists before changing its style
      if (elementToHide) {
        elementToHide.style.setProperty("display", "block", "important");
      }
  };

  const toggleMenuItem = () => {
    setIsSubmenuOpen(!isSubmenuOpen);
  };

  useEffect(() => {
   
  }, []);

  const handleMenuItemClick = () => {
    // Find the element with the class 'css-1l5fxv3'
    const elementToHide = document.querySelector(".css-1l5fxv3");
    collapseSidebar(true);
    // Check if the element exists before changing its style
      if (elementToHide) {
        elementToHide.style.setProperty("display", "none", "important");
      }

  };

  const handleOutsideClick = (e) => {
    if (
      e.target.closest("#page-content") 
    ) {
      collapseSidebar(true);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [isExpanded]);

  function handleToggle() {
    if (isCollapsed) {
      collapseSidebar(false);
      setIsExpanded(true);
    } else {
      collapseSidebar(true);
      setIsExpanded(false);
    }
  }
  return (
    <div>
    <Sidebar
      collapsed={!isExpanded}
      className="sidebar"
      defaultCollapsed="true"
    >
      {menuData.map((menu) => (
        <Menu key={menu.menuId}>
          {menu.subMenu && menu.subMenu.length > 0 ? (
            <SubMenu
              style={{
                fontSize: "20px",
                height: "45px",
                borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
              }}
              label={menu.menuName}
              icon={<i className={menu.icon}></i>}
              hide-label
              onClick={() => handleSubmenuClick(menu.id)}
              open={menu.id === openSubmenuId}
              title={menu.menuName}
            >
              {menu.subMenu.map((subMenu) => (
                <MenuItem
                  style={{
                    fontSize: "20px",
                    height: "40px",

                    borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
                  }}
                  onClick={handleMenuItemClick}
                  key={subMenu.subMenuId}
                  tooltipfield={subMenu.subMenuId}
                  // icon={<i className={subMenu.icon}></i>}
                >
                  {subMenu.subMenuName === "Leave Policy" ? (
                    <a
                      href={`${process.env.PUBLIC_URL}/LeavePolicy.docx`}
                      // target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      {subMenu.subMenuName}
                    </a>
                  ) 
                  // : subMenu.subMenuName === "Holiday List-2023" ? (
                  //   <a
                  //     href={`${process.env.PUBLIC_URL}/HolidayList2023.docx`}
                  //     // target="_blank"
                  //     rel="noopener noreferrer"
                  //     style={{ textDecoration: "none", color: "inherit" }}
                  //   >
                  //     {subMenu.subMenuName}
                  //   </a>
                  // ) 
                  : (
                    <Link
                      to={`/${subMenu.urlName}`}
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      {subMenu.subMenuName}
                    </Link>
                  )}
                  {/* {subMenu.subMenuName} */}
                </MenuItem>
              ))}
            </SubMenu>
          ) : (
            //link to the menu URL when there are no submenus
            <MenuItem
              style={{
                fontSize: "20px",
                height: "45px",
                borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
              }}
              key={menu.menuId}
              icon={<i className={menu.icon}></i>}
              component={<Link to={`/${menu.urlName}`} />}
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

  // const [menuData, setMenuData] = useState([]);

  // useEffect(() => {
  //   axios
  //     .get(`${END_POINT.ltsURL}/menu/getAllMenuDetailsByRole/Admin 1`)
  //     .then((response) => setMenuData(response.data));
  // }, []);
  // console.log(menuData);

  // return (
  //   <Sidebar collapsedWidth="0" width="13rem">
  //     {menuData.map((menu) => (
  //       <Menu key={menu.menuId}>
  //         <SubMenu
  //           style={{
  //             marginLeft: "-1rem",
  //             fontSize: "14px",
  //             height: "40px",
  //             borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
  //           }}
  //           label={menu.menuName}
  //           icon={<i className={menu.icon}></i>}
  //         >
  //           {menu.subMenu.map((subMenu) => (
  //             <MenuItem
  //               key={subMenu.subMenuId}
  //               icon={<i className={subMenu.icon}></i>}
  //               style={{
  //                 marginLeft: "-1rem",
  //                 fontSize: "13px",
  //                 height: "40px",
  //                 borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
  //               }}
  //               component={<Link to={`/${subMenu.urlName}`} />}
  //             >
  //               {subMenu.subMenuName}
  //             </MenuItem>
  //           ))}
  //         </SubMenu>
  //       </Menu>
  //     ))}
  //   </Sidebar>
  // );
}

export default SidebarLeft;
