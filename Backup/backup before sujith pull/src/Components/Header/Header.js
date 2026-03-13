import React, { useState, useEffect } from "react";
import { useProSidebar } from "react-pro-sidebar";
import logo from "./../../assets/images/GalaxE-Solutions-White.svg";
import END_POINT from "../../END_POINT";
import { BsSun } from "react-icons/bs";
import { Dropdown} from "react-bootstrap";
import DisplayTheme from "./DisplayTheme";
import { useNavigate } from "react-router-dom";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import axios from "axios";

function Header() {
  const [modalState, setModalState] = useState(false);
  const [displayTheme, setDisplayTheme] = useState(localStorage.getItem("displayTheme"));
  const [show, setShow] = useState(false);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userRoles, setUserRoles] = useState([]);
  const navigate = useNavigate();

  const handleCloseSelectRole = () => setShow(false);
  const handleShowSelectRole = () => setShow(true);

  useEffect(() => {
    const storedRole = localStorage.getItem("loggedInRole");
    if (storedRole) {
      setUserRoles([storedRole]);
    }
  }, []);

    const fetchUserRoleDetails = async () => {
      setIsLoading(true);
      if (localStorage.getItem("empCode") !== null || localStorage.getItem("empCode") !== undefined) {
        await axios
          .get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${localStorage.getItem("empCode")}`)
          .then((response) => {
            if (response.data != null) {
              setUserRoles(response.data.data);
              return response.data.data;
            }
          })
          .catch((err)=>{
            console.log("error",err)
          })
      }
      setIsLoading(false);
    };


  useEffect(() => {
    const selectedRole = localStorage.getItem("loggedInRole");
    const updatedUserRoles = userRoles.map((element) => ({
      ...element,
      selected: element.roleName === selectedRole,
    }));

    setUserRoles((prevUserRoles) => [...updatedUserRoles]);
  }, []);

  useEffect(() => {
    const selectedUser = localStorage.getItem("loggedInUser");
    const updatedUsers = users.map((element) => ({
      ...element,
      selected: element.empCode === selectedUser,
    }));

    setUsers((prevUserRoles) => [...updatedUsers]);
  }, []);

  useEffect(() => {
    const getDisplayMode = async () => {
        setDisplayTheme(localStorage.getItem("displayTheme"))
    };

    getDisplayMode();
  }, []);
  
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
  }, [displayTheme,modalState]);

  const { collapseSidebar } = useProSidebar(false);

  const handleSidebarCollapse = () => {
    collapseSidebar();
  };

  const handleRoleClick = (selectedRole) =>{
     const userRoles= fetchUserRoleDetails();
    const updatedRoles = userRoles.map((role) => ({
      ...role,
      selected: role.roleName === selectedRole.roleName,
    }));
    setUserRoles(updatedRoles);
    localStorage.setItem("loggedInRole", selectedRole.roleName);
    handleCloseSelectRole();
  };

  // const handleUserClick = async (selectedUser) => {
  //   const updatedUsers = users.map((user) => ({
  //     ...user,
  //     selected: user.empCode === selectedUser.empCode,
  //   }));
  //   setUsers(updatedUsers);
  //   localStorage.setItem("loggedInUser", selectedUser.empCode);
  //   await axios
  //     .get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${selectedUser.empCode}`)
  //     .then((response) => {
  //       if (response.data != null) {
  //         localStorage.setItem("loggedInRole", response.data.data[0].roleName);
  //         setUserRoles(response.data.data);
  //       }
  //     });
  
  // };

  const handleLogout = () => {
    console.log("logged out")
    sessionStorage.clear()
    localStorage.clear()
    navigate("/login")
  }
  const mySentence = localStorage.getItem("firstName")+ " "+localStorage.getItem("lastName");
  const nameSplit = mySentence.split(" ");
  
  for (let i = 0; i < nameSplit.length; i++) {
    nameSplit[i] = nameSplit[i][0].toUpperCase();
  }
  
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
            { localStorage.getItem("loggedInRole") ? localStorage.getItem("loggedInRole").toUpperCase() :userRoles.roleName}
          </div>
          <Dropdown className="DropDown">
            <Dropdown.Toggle
              id="dropdown-basic"
              variant="bg-transparent text-white"
            >
              <a className="profileLinkwidth me-4">
                <span className="Profile_name">
                  <span className="First_name">{localStorage.getItem("firstName")[0].toUpperCase()}</span>
                  <span className="Last_Name">{localStorage.getItem("lastName")[0].toUpperCase()}</span>
                </span>
              </a>
            </Dropdown.Toggle>
            <Dropdown.Menu drop="start">
            <Dropdown.Item style={{fontStyle: "italic",textTransform: 'capitalize'}}>
                {"Hi, " + localStorage.getItem("firstName")+ " "+localStorage.getItem("lastName")}
              </Dropdown.Item>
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
                <Dropdown.Menu className="dropdown-header-main">
                  {/* {userRoles.map((element) => (
                    <Dropdown.Item onClick={() => handleRoleClick(userRoles)}>{userRoles}
                      {element.roleName}
                    </Dropdown.Item>
                  ))}  */}
                </Dropdown.Menu>
              </Dropdown>
              {/* <Dropdown className="DropDown custom-dropdown">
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
              </Dropdown> */}
              <Dropdown.Item onClick={() => setModalState(true)}>
                <i>
                  <BsSun />
                </i>
                &ensp;{appLables.header.labels.changeAppearance}
              </Dropdown.Item>
              <Dropdown.Item onClick={() =>
                handleLogout()}>
                <i className="fa fa-sign-out"></i>&ensp;
                {appLables.header.labels.logout}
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
