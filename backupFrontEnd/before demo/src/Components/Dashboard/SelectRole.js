import React, { useEffect, useState } from "react";
import { Dropdown, Row, Col } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import userImage from "../../assets/images/profilePhoto.png";
import { appLables } from "../../LabelConfig";
import NotifyUser from "../Notification/NotifyUser";
import logo from "./../../assets/images/GalaxE-Solutions-White.svg";
import END_POINT from "../../END_POINT";
import axios from "axios";
// import Spinner from "../Spinner/Spinner";

function SelectRole(props) {
  const location = useLocation();
  const navigate = useNavigate();
//   function handleLogout() {
//     localStorage.clear();
//     sessionStorage.clear();
//     navigate("/login");
//   }

  const [loginRoles, setLoginRoles] = useState();
  const userRole = localStorage.getItem("userRole");
  const role = JSON.parse(localStorage.getItem("userRole")) || [];
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userRoles, setUserRoles] = useState([]);

  useEffect(() => {
    const fetchUserDetails = async () => {
    //   setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsUserURL}/user/getUserByName/gsonu`
        )
        .then((response) => {
          if (response.data != null) {
            setFirstName(response.data.firstName);
            setLastName(response.data.lastName);
            setUserRoles(response.data.userRole);
          }
        });
    //   setIsLoading(false);
    };
    fetchUserDetails();
  }, []);

  return (
    <>
      <div classNameName="pos-f-t">
        <div className="collapse" id="navbarToggleExternalContent">
          <div className="bg-dark p-4"></div>
        </div>
        <nav className="navbar navbar-dark navBarColor">
          <a style={{ textDecoration: "none" }}>
          <img src={logo} style={{ height: "40px" }} className="mt-1 ms-1" />
            {/* <h5 style={{ color: "white" }} className="ms-3">
              GxPlanning
            </h5> */}
          </a>
          <Dropdown className="DropDown">
            <Dropdown.Toggle
              id="dropdown-basic"
              variant="bg-transparent text-white"
            >
              <text className="headerUserName">
                <text>
                  {firstName} {lastName}
                </text>
              </text>
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item>
                <i class="fa fa-sign-out"></i>&ensp;
                <text className="logoutButton" 
                // onClick={handleLogout}
                >
                  {appLables.generic.labels.logout}
                </text>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </nav>
      </div>

      <div className="mainDiv_selectRole">
        <center>
          <text className="welcome">{appLables.selectRole.labels.welcome}</text>
          <br></br>
          <text className="loginAsLabel">{appLables.selectRole.labels.loginAs}</text>
          <br></br>
          <div className="rolesBoxDiv">
            {userRoles.map((element) => (
              <div
                className="boxContainer"
                onClick={() => roleLogin(element.roleName)}
              >
                <div>
                  <img src={userImage} className="userImage" />
                </div>
                <button className="loginRoleButtons">
                  {element.roleName}{" "}
                </button>
              </div>
            ))}
          </div>
        </center>
      </div>
      {/* <Spinner loading={isLoading} /> */}
    </>
  );
  function roleLogin(e) {
    if (e == "ADMIN 1") {
      localStorage.setItem("LoggedInRole", e);
      NotifyUser(appLables.generic.labels.success, "Logged In As SCRUM MASTER");
      navigate("/");
    } else if (e == "ADMIN 2") {
      localStorage.setItem("ADMIN 2", e);
      NotifyUser(appLables.generic.labels.success, "Logged In As ADMIN");
      navigate("/");
    } else if (e == "ACCOUNT HEAD") {
      localStorage.setItem("LoggedInRole", e);
      NotifyUser(appLables.generic.labels.success, "Logged In As MEMBER");
      navigate("/");
    }
    else if (e == "MANAGER") {
        localStorage.setItem("LoggedInRole", e);
        NotifyUser(appLables.generic.labels.success, "Logged In As MEMBER");
        navigate("/");
      }
      else if (e == "EMPLOYEE") {
        localStorage.setItem("LoggedInRole", e);
        NotifyUser(appLables.generic.labels.success, "Logged In As MEMBER");
        navigate("/");
      }
    // if (location.state != null) {
    //   navigate(location.state.pathName);
    // } else {
    //   navigate("/dashboard");
    // }
  }
}

export default SelectRole;
