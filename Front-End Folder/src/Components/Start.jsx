import axios from "axios";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './style.css'
useEffect

const Start = () => {
    const navigate = useNavigate()
  axios.defaults.withCredentials = true;
  useEffect(() => {
    axios.get('http://localhost:3000/verify')
    .then(result => {
      if(result.data.Status) {
        if(result.data.role === "admin") {
          navigate('/dashboard')
        } else {
          navigate('/employee_detail/'+result.data.id)
        }
      }
    }).catch(err =>console.log(err))
  }, [])

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 loginPage">
      <div className="p-4 rounded w-100" style={{maxWidth: '420px'}}>
        <div className="loginForm p-4">
          <h2 className="text-center mb-4">Welcome</h2>
          <p className="text-muted text-center mb-4">Choose how you want to sign in</p>
          <div className="d-grid gap-3">
            <button type="button" className="btn btn-primary" onClick={() => {navigate('/employee_login')}}>
              Continue as Employee
            </button>
            <button type="button" className="btn btn-success" onClick={() => {navigate('/adminlogin')}}>
              Continue as Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Start;
