import React, { useState, useEffect } from "react";
import { useProSidebar } from "react-pro-sidebar";
import logo from "./../../assets/images/GalaxE-Solutions-White.svg";
import END_POINT from "../../END_POINT";
import { BsSun } from "react-icons/bs";
import { Dropdown, Modal, Offcanvas } from "react-bootstrap";
import DisplayTheme from "./DisplayTheme";
import { useNavigate } from "react-router-dom";
import { apiGet } from "../Util/Api";
import axios from "axios";
import { appLables } from "../../LabelConfig";

function Header() {
  const [modalState, setModalState] = useState(false);
  const [displayTheme, setDisplayTheme] = useState("DEFAULT");
  const [show, setShow] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [userRoles, setUserRoles] = useState([]);

  const navigate = useNavigate();

  const handleCloseSelectRole = () => setShow(false);
  const handleShowSelectRole = () => setShow(true);

  useEffect(() => {
    const fetchUserDetails = async () => {
      // setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsUserURL}/user/getUserByName/sgupta@gmail.com`)
        .then((response) => {
          if (response.data != null) {
            setFirstName(response.data.data.firstName);
            setLastName(response.data.data.lastName);
            setUserRoles(response.data.data.userRole);
          }
        });
      // setIsLoading(false);
    };
    fetchUserDetails();
  }, []);

  useEffect(() => {
    const selectedRole = localStorage.getItem("LoggedInRole");
    const updatedUserRoles = userRoles.map((element) => ({
      ...element,
      selected: element.roleName === selectedRole,
    }));

    // Use a callback function to update the state
    setUserRoles((prevUserRoles) => [...updatedUserRoles]);
  }, []);

  // const setDisplayMode = async (displaymode) => {
  //   await axios
  //     .put(`${END_POINT.ltsUserURL}/displayMode/updateDisplayMode/000`, {
  //       displayMode: displaymode,
  //       lastModifiedBy: "Nireeksha",
  //     })
  //     .catch((error) => console.log(error));
  // };

  useEffect(() => {
    const getDisplayMode = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsUserURL}/displayMode/getMode/sgupta@gmail.com`
        );
        setDisplayTheme(response.data.data.displayModeValue);
      } catch (error) {
        console.error(error);
      }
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
  }, [displayTheme]);

  const { collapseSidebar } = useProSidebar(false);

  const handleSidebarCollapse = () => {
    collapseSidebar();
  };

  const handleRoleClick = (selectedRole) => {
    // Mark the clicked role as selected and unselect the others
    const updatedRoles = userRoles.map((role) => ({
      ...role,
      selected: role.roleName === selectedRole.roleName,
    }));
    setUserRoles(updatedRoles);
    localStorage.setItem("LoggedInRole", selectedRole.roleName);
    window.location.reload();
    // Close the Offcanvas (optional)
    handleCloseSelectRole();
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
          <div style={{marginRight:"15px", fontSize:"12px"}}>{localStorage.getItem('LoggedInRole')}</div>
          <a className="headerIcon">
            <i className="fa fa-bell"></i>
          </a>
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
              <Dropdown.Item>
                <i className="fa fa-user"></i>&ensp;{appLables.header.labels.profile}
              </Dropdown.Item>
              <Dropdown className="DropDown custom-dropdown">
            <Dropdown.Toggle
              id="dropdown-basic"
              variant="bg-transparent "
              drop="start"
            >
              <span style={{fontSize:"small", marginRight:"25px", marginLeft:"-8px"}}>
              <i className="fa fa-exchange" ></i>
                &ensp;{appLables.header.labels.changeRole}</span>
              {/* <a className="profileLinkwidth me-4">
                <span className="Profile_name">
                  <span className="First_name">Sonu</span>
                  <span className="Last_Name">Gupta</span>
                </span>
              </a> */}
            </Dropdown.Toggle>
            <Dropdown.Menu style={{marginLeft:"-150px"}}>
            {userRoles.map((element) => (
              <Dropdown.Item  onClick={() => handleRoleClick(element)}>
               {element.roleName}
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
          <a className="headerIcon me-3">
            <i className="fa fa-sign-out"></i>
          </a>
          {modalState && (
            <DisplayTheme
              show={setModalState}
              setDisplayTheme={setDisplayTheme}
              displayTheme={displayTheme}
            />
          )}
        </div>
      </nav>
      <Modal
        show={show}
        onHide={handleCloseSelectRole}
        className="top-right-modal"
      >
        {/* <Modal.Header closeButton>
          <Modal.Title>Change Role</Modal.Title>
        </Modal.Header> */}
        <Modal.Body style={{borderRadius:"5px"}}>
          <ul className="role-list">
            {userRoles.map((element) => (
              <li  className="role-list-data" key={element.roleName}>
                <button
                  className={`role-button ${
                    element.selected ? "selected" : ""
                  }`}
                  onClick={() => handleRoleClick(element)}
                >
                  {element.roleName}
                </button>
              </li>
            ))}
          </ul>
        </Modal.Body>
        {/* <Modal.Footer>
          <button class="compoffResetButton" onClick={handleCloseSelectRole}>
            Close
          </button>
        </Modal.Footer> */}
      </Modal>
      {/* <Offcanvas show={show} onHide={handleCloseSelectRole} placement="end" style={{width:"250px"}}>
     <Offcanvas.Header closeButton>
       <Offcanvas.Title>Select Role</Offcanvas.Title>
     </Offcanvas.Header>
      <Offcanvas.Body>
        <ul className="role-list">
          {userRoles.map((element) => (
            <li key={element.roleName}>
              <button
                className={`role-button ${element.selected ? "selected" : ""}`}
                onClick={() => handleRoleClick(element)}
              >
                {element.roleName}
              </button>
            </li>
          ))}
        </ul>
      </Offcanvas.Body>
      </Offcanvas>  */}
    </>
  );
}

export default Header;
