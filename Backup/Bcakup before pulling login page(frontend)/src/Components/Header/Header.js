import React, { useState, useEffect } from "react";
import { useProSidebar } from "react-pro-sidebar";
import logo from "./../../assets/images/GalaxE-Solutions-White.svg";
import END_POINT from "../../END_POINT";
import { BsSun } from "react-icons/bs";
import { Dropdown, Modal, Offcanvas } from "react-bootstrap";
import DisplayTheme from "./DisplayTheme";
import { useNavigate } from "react-router-dom";
import { apiGet } from "../Util/Api";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import axios from "axios";

function Header() {
  const [modalState, setModalState] = useState(false);
  const [displayTheme, setDisplayTheme] = useState("DEFAULT");
  const [show, setShow] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [userRoles, setUserRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleCloseSelectRole = () => setShow(false);
  const handleShowSelectRole = () => setShow(true);

  useEffect(() => {
    if (!localStorage.getItem("LoggedInRole")) {
      localStorage.setItem("LoggedInRole", "Associate Technical Lead");
    }
  
    if (!localStorage.getItem("LoggedInUser")) {
      localStorage.setItem("LoggedInUser", "123");
    }
  }, []);


  useEffect(() => {
    const fetchUserRoleDetails = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${localStorage.getItem("LoggedInUser")}`)
        .then((response) => {
          console.log(response.data);
          if (response.data != null) {
            setUserRoles(response.data.data);
          }
        });
      setIsLoading(false);
    };
    fetchUserRoleDetails();
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-users`)
        .then((response) => {
          console.log(response.data);
          if (response.data != null) {
            setUsers(response.data.data);
          }
        });
      setIsLoading(false);
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    const selectedRole = localStorage.getItem("LoggedInRole");
    const updatedUserRoles = userRoles.map((element) => ({
      ...element,
      selected: element.roleName === selectedRole,
    }));

    setUserRoles((prevUserRoles) => [...updatedUserRoles]);
  }, []);

  useEffect(() => {
    const selectedUser = localStorage.getItem("LoggedInUser");
    const updatedUsers = users.map((element) => ({
      ...element,
      selected: element.empCode === selectedUser,
    }));

    setUsers((prevUserRoles) => [...updatedUsers]);
  }, []);

  useEffect(() => {}, []);

  useEffect(() => {
    const body = document.body;

    if (displayTheme === "DARK") {
      body.classList.add("dark-mode");
      body.classList.remove("light-mode");
    } else if (displayTheme === "LIGHT") {
      body.classList.add("light-mode");
      body.classList.remove("dark-mode");
    } else if (displayTheme === "DEFAULT") {
      body.classList.remove("dark-mode");
      body.classList.remove("light-mode");
    }
  }, [displayTheme]);

  const { collapseSidebar } = useProSidebar(false);

  const handleSidebarCollapse = () => {
    collapseSidebar();
  };

  const handleRoleClick = (selectedRole) => {
    const updatedRoles = userRoles.map((role) => ({
      ...role,
      selected: role.roleName === selectedRole.roleName,
    }));
    setUserRoles(updatedRoles);
    localStorage.setItem("LoggedInRole", selectedRole.roleName);
    window.location.reload();
    handleCloseSelectRole();
  };

  const handleUserClick = async (selectedUser) => {
    const updatedUsers = users.map((user) => ({
      ...user,
      selected: user.empCode === selectedUser.empCode,
    }));
    setUsers(updatedUsers);
    localStorage.setItem("LoggedInUser", selectedUser.empCode);
    await axios
      .get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${selectedUser.empCode}`)
      .then((response) => {
        console.log(response.data);
        if (response.data != null) {
          localStorage.setItem("LoggedInRole", response.data.data[0].roleName);
          setUserRoles(response.data.data);
        }
      });
    window.location.reload();
  };
  

  return (
    <>
      <nav className="navbar navBarColor">
        <div className="d-flex align-items-center ms-3">
          <div className="barIcon" onClick={handleSidebarCollapse}>
            <i className="fa fa-bars"></i>
          </div>
          <a href="/">
            <img src={logo} style={{ height: "40px" }} className="mt-1 ms-1" />
          </a>
        </div>
        <div className="d-flex align-items-center">
          <div style={{ marginRight: "0px", fontSize: "12px" }}>
          {localStorage.getItem("LoggedInRole") ? localStorage.getItem("LoggedInRole").toUpperCase() : "sonu"}
          </div>
          <Dropdown className="DropDown">
            <Dropdown.Toggle
              id="dropdown-basic"
              variant="bg-transparent text-white"
            >
              <a className="profileLinkwidth me-4">
                <span className="Profile_name">
                  <span className="First_name">Sonu</span>
                  <span className="Last_Name">Gupta</span>
                </span>
              </a>
            </Dropdown.Toggle>
            <Dropdown.Menu drop="start">
              <Dropdown.Item onClick={() => navigate("/user/user-profile")}>
                <i className="fa fa-user"></i>&ensp;
                {appLables.header.labels.profile}
              </Dropdown.Item>
              <Dropdown className="DropDown custom-dropdown">
                <Dropdown.Toggle
                  id="dropdown-basic"
                  variant="bg-transparent "
                  drop="start"
                >
                  <span
                    style={{
                      fontSize: "small",
                      marginRight: "25px",
                      marginLeft: "-8px",
                    }}
                  >
                    <i className="fa fa-exchange"></i>
                    &ensp;{appLables.header.labels.changeRole}
                  </span>
                </Dropdown.Toggle>
                <Dropdown.Menu style={{ marginLeft: "-150px" }}>
                  {userRoles.map((element) => (
                    <Dropdown.Item onClick={() => handleRoleClick(element)}>
                      {element.roleName}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown>
              <Dropdown className="DropDown custom-dropdown">
                <Dropdown.Toggle
                  id="dropdown-basic"
                  variant="bg-transparent "
                  drop="start"
                >
                  <span
                    style={{
                      fontSize: "small",
                      marginRight: "25px",
                      marginLeft: "-8px",
                    }}
                  >
                    <i className="fa fa-exchange"></i>
                    &ensp;Change User
                  </span>
                </Dropdown.Toggle>
                <Dropdown.Menu
                  style={{
                    marginLeft: "-150px",
                    maxHeight: "200px",
                    overflowY: "auto",
                  }}
                >
                  {users.map((element) => (
                    <Dropdown.Item onClick={() => handleUserClick(element)}>
                      {element.firstName}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown>
              <Dropdown.Item onClick={() => setModalState(true)}>
                <i>
                  <BsSun />
                </i>
                &ensp;{appLables.header.labels.changeAppearance}
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          {modalState && (
            <DisplayTheme
              show={setModalState}
              setDisplayTheme={setDisplayTheme}
              displayTheme={displayTheme}
            />
          )}
        </div>
      </nav>
      <Spinner loading={isLoading} />
    </>
  );
}

export default Header;
