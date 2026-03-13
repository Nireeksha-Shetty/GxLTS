import React, { useState } from 'react'
import { useForm } from 'react-hook-form';
import { appLables } from '../../LabelConfig';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    setValue,
  } = useForm({});

  const handleLogin = (formData)=>{
    console.log(formData)
  }
  return (
    <>
        <div className='parentDiv'>
        <nav className="navbar navbar-dark navBarColor">
          <a href="#" style={{ textDecoration: "none" }}>
            <h5 style={{ color: "white", marginLeft: "20px" }}>{appLables.login.headings.ltsApplication}</h5>
          </a>
        </nav>
          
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
                  {...register("userPassword", {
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
              {errors.userPassword && (
                <div className="error" style={{ color: "red" }}>
                  {errors.userPassword.message}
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