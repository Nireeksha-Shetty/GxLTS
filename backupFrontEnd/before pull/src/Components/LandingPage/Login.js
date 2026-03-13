import React, { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { appLables } from '../../LabelConfig';
import axios from 'axios';
import END_POINT from '../../END_POINT';
import NotifyUser from '../Notifications/NotifyUser';
import { useNavigate } from 'react-router-dom';
import SidebarLeft from '../SideBar/SideBar';
import Spinner from '../Spinner/Spinner';


const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({});

  const handleUserRole = useCallback(async (empCode) => {
    try {
      const response = await axios.get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${empCode}`);
      console.log(response.data);

      if (response.data != null) {
        localStorage.setItem("loggedInRole", response.data.data[0].roleName);
      }
    } catch (error) {
      console.error("Error in handleUserRole:", error);
    }
  }, []);
  const validateEmail = (emailId) => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!emailRegex.test(emailId)) {
      return null;
    } else {
      return emailId;
    }
  }

  const validateUserName = (username) =>{
    if(username.includes(' ') || username.includes('@') || username.includes('.com') ){
      return null;
  }
  else{
    return username;
  }
}

  const handleFormSubmit = useCallback(async (formData) => {
    const data = {
      email:validateEmail(formData.userName),
      userName:validateUserName(formData.userName),
      password:formData.password,
    }

    if(!(!data.email && !data.userName)){
      console.log("login data",data)
       setIsLoading(true)

    try {

      const response = await axios.post(`${END_POINT.ltsUserURL}/api/user/validate-user`, data); 
      await handleUserRole(response.data.data.empCode);
      sessionStorage.setItem("isLoggedIn", true);
      localStorage.setItem("loggedInUser", response.data.data.username);
      localStorage.setItem("empCode", response.data.data.empCode);
      localStorage.setItem("firstName", response.data.data.firstName);
      localStorage.setItem("lastName", response.data.data.lastName);
      NotifyUser(appLables.generic.labels.success, response.data.message);
      setIsLoading(false)
      navigate("/");
    } catch (error) {
      if (error.response.data.message === "400 BAD_REQUEST \"Invalid password\"") {
        NotifyUser(appLables.generic.labels.error, "Invalid password");
      } else if (error.response.data.message === "404 NOT_FOUND \"User not found\"") {
        NotifyUser(appLables.generic.labels.error, "User not found");
      } else {
        console.log("error", error);
      }
      setIsLoading(false)
    }
    setIsLoading(false)
          
    }
  else{
    NotifyUser(appLables.generic.labels.warn,"Please enter valid username/email")
  }

   
  }, [handleUserRole, navigate]);

  const { userName, password } = errors;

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
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="form-outline mb-4">
              <label className="form-label">{appLables.login.labels.usernameEmail}</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Enter username / email"
                maxLength={30}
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
                  maxLength={30}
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
                  />
                  <label className="form-check-label">{appLables.login.labels.rememberMe}</label>
                </div>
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
      <Spinner loading={isLoading} />
    </>
  )
}

export default Login;
