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
import axios from "axios";
import END_POINT from "../../END_POINT";

function SidebarLeft() {
  const { collapseSidebar, isCollapsed } = useProSidebar();
  const [isExpanded, setIsExpanded] = React.useState(true);
  const [menuData, setMenuData] = useState([]);

  useEffect(() => {
    axios
      .get(`${END_POINT.ltsUserURL}/menu/getAllMenuDetailsByRole/${localStorage.getItem('LoggedInRole')}`)
      .then((response) => {setMenuData(response.data.data); console.log(response.data.data)});
  }, []);
  console.log(menuData);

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
    // <div id="app" style={( { display: "flex" })}>
    <Sidebar collapsed={!isExpanded} className="sidebar" defaultCollapsed="true">
      {menuData.map((menu) => (
        <Menu key={menu.menuId}>
          <SubMenu
            style={{
              fontSize: "20px",
              height: "45px",
              borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
            }}
            label={menu.menuName}
            icon={<i className={menu.icon}></i>}
            hide-label
          >
            {menu.subMenu.map((subMenu) => (
              <MenuItem
                style={{
                  fontSize: "20px",
                  height: "40px",
                  marginLeft: "-20px",
                  borderBottom: "1px solid rgba(0, 0, 0, 0.09)",
                }}
                key={subMenu.subMenuId}
                icon={<i className={subMenu.icon}></i>}
                component={<Link to={`/${subMenu.urlName}`} />}
              >
                {subMenu.subMenuName}
              </MenuItem>
            ))}
          </SubMenu>
          {/* <MenuItem
            icon={<i className="fa fa-bars"></i>}
            onClick={() => {
              collapseSidebar();
            }}
            style={{ textAlign: "center" }}
          >
            {" "}
          </MenuItem>

          <MenuItem icon={<i className="fa fa-user"></i>} hide-label>
            Home
          </MenuItem>
          <MenuItem icon={<i className="fa fa-user"></i>} hide-label>
            Team
          </MenuItem>
          <MenuItem icon={<i className="fa fa-user"></i>} hide-label>
            Contacts
          </MenuItem>
          <MenuItem icon={<i className="fa fa-user"></i>} hide-label>
            Profile
          </MenuItem>
          <MenuItem icon={<i className="fa fa-user"></i>} hide-label>
            FAQ
          </MenuItem> */}
        </Menu>
      ))}
    </Sidebar>
    // </div>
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
