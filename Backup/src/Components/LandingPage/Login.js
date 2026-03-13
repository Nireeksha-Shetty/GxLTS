import React, { useState } from 'react'
import { useForm } from 'react-hook-form';
import { appLables } from '../../LabelConfig';
import axios from 'axios';
import END_POINT from '../../END_POINT';
import NotifyUser from '../Notifications/NotifyUser';
import { useNavigate } from 'react-router-dom';
import SidebarLeft from '../SideBar/SideBar';


export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    setValue,
  } = useForm({});

  const handleLogin = async (formData) => {
    console.log(formData);
    try {
      const response = await axios.post(`${END_POINT.ltsUserURL}/api/user/validate-user`, formData);
  
      NotifyUser(appLables.generic.labels.success, response.data.message);
      console.log("response user--", response);
  
      await handleUserRole(response.data.data.empCode);
  
      sessionStorage.setItem("isLoggedIn", true);
      localStorage.setItem("loggedInUser", response.data.data.username);
      localStorage.setItem("empCode", response.data.data.empCode);
      localStorage.setItem("firstName", response.data.data.firstName);
      localStorage.setItem("lastName", response.data.data.lastName);
      
      navigate("/");
    } catch (error) {
      console.log("error", error);
    }
  };
  
  const handleUserRole = async (empCode) => {
    try {
      const response = await axios.get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${empCode}`);
      console.log(response.data);
  
      if (response.data != null) {
        localStorage.setItem("loggedInRole", response.data.data[0].roleName);
      }
    } catch (error) {
      console.error("Error in handleUserRole:", error);
    }
  };
  return (
    <>
        <div className='parentDiv'>
        <nav className="navbar navbar-dark navBarColor">
          <a href="#" style={{ textDecoration: "none" }}>
            <h5 style={{ color: "white", marginLeft: "20px" }}>{appLables.login.headings.ltsApplication}</h5>
          </a>
        </nav>
          <br></br>
        <div className="loginMain">
          <center>
            <h5 style={{ color: "orange" }}>{appLables.login.labels.login}</h5>
          </center>
          <br></br>
          <form onSubmit={handleSubmit(handleLogin)}>
            <div className="form-outline mb-4">
              <label className="form-label">{appLables.login.labels.username}</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Enter username"
                maxLength={100}
                {...register("userName", { required: "Username is required" })}
              />
              {errors.userName && errors.userName.type === "required" && (
                <div className="error" style={{ color: "red" }}>
                  {errors.userName.message}
                </div>
              )}
            </div>
            <div className="form-outline mb-4">
              <label className="form-label">{appLables.login.labels.password}</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control form-control-sm"
                  placeholder="Enter password"
                  maxLength={100}
                  {...register("password", {
                    required: "Password is required",
                  })}
                />
                <div
                  className="eye-icon"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <i className="fa fa-eye-slash"></i>
                  ) : (
                    <i className="fa fa-eye"></i>
                  )}
                </div>
              </div>
              {errors.password && (
                <div className="error" style={{ color: "red" }}>
                  {errors.password.message}
                </div>
              )}
            </div>

            <div className="row mb-4">
              <div className="col d-flex justify-content-center">
                <div className="form-check" >
                  <input
                    className="form-check-input"
                    type="checkbox"

                    // value={rememberMe}
                  />
                  <label className="form-check-label">{appLables.login.labels.rememberMe}</label>
                  </div>
                  {/* <div className='col'>
                <a
                  onClick={() => {}}
                  style={{ cursor: "pointer" }}
                  className='form-check-link '
                >
                  Forgot Password?
                </a>
                </div> */}

              </div>
            </div>
            <center>
              <button
                type="submit"
                className="btn btn-secondary btn-block mb-4 form-control-sm"
              >
                {appLables.login.buttons.signIn}
              </button>
            </center>
            <div className="text-center">
            </div>
          </form>
        </div>
        </div>
    </>
  )
}