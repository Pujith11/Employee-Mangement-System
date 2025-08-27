import React, { useState } from 'react'
import './style.css'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const Login = () => {

    const [values, setValues] = useState({
        email: '',
        password: ''
    })
    const [otp, setOtp] = useState('')
    const [requireOtp, setRequireOtp] = useState(false)
    const [error, setError] = useState(null)
    const navigate = useNavigate()
    axios.defaults.withCredentials = true;
    
    const handleSubmit = (event) => {
        event.preventDefault()
        
        if (!values.email.trim() || !values.password.trim()) {
            setError("Email and password are required");
            return;
        }
        setError(null)
        
        axios.post('http://localhost:3000/auth/adminlogin', {
            email: values.email.trim(),
            password: values.password
        })
        .then(result => {
            if(result.data.loginStatus) {
                // Direct login (no OTP required)
                localStorage.setItem("valid", true)
                if (result.data.adminData) {
                    localStorage.setItem("adminEmail", result.data.adminData.email)
                }
                navigate('/dashboard')
            } else if (result.data.requireOtp) {
                setRequireOtp(true)
                setError(result.data.message || 'Enter the OTP sent to your email')
            } else {
                setError(result.data.Error)
            }
        })
        .catch(err => {
            console.log(err);
            setError("Login failed. Please try again.");
        })
    }

    const handleVerifyOtp = (e) => {
        e.preventDefault()
        if (!values.email.trim() || !otp.trim()) {
            setError('Email and OTP are required')
            return
        }
        setError(null)
        axios.post('http://localhost:3000/auth/verify_admin_otp', {
            email: values.email.trim(),
            otp: otp.trim()
        }).then(result => {
            if (result.data.loginStatus) {
                localStorage.setItem("valid", true)
                if (result.data.adminData) {
                    localStorage.setItem("adminEmail", result.data.adminData.email)
                }
                navigate('/dashboard')
            } else {
                setError(result.data.Error || 'Invalid OTP')
            }
        }).catch(err => {
            console.log(err)
            setError('Failed to verify OTP')
        })
    }

  return (
    <div className='d-flex justify-content-center align-items-center vh-100 loginPage'>
        <div className='p-4 rounded w-100' style={{maxWidth: '420px'}}>
            <div className='loginForm p-4'>
            <div className='text-warning mb-2'>
                {error && error}
            </div>
            <h2 className='mb-3 text-center'>Admin Sign in</h2>
            {!requireOtp ? (
            <form onSubmit={handleSubmit}>
                <div className='mb-3'>
                    <label htmlFor="email"><strong>Email: <span className="text-danger">*</span></strong></label>
                    <input 
                        type="email" 
                        name='email' 
                        id="email"
                        autoComplete='off' 
                        placeholder='Enter Email'
                        required
                        onChange={(e) => setValues({...values, email : e.target.value})} 
                        className='form-control rounded-0'
                    />
                </div>
                <div className='mb-3'> 
                    <label htmlFor="password"><strong>Password: <span className="text-danger">*</span></strong></label>
                    <input 
                        type="password" 
                        name='password' 
                        id="password"
                        placeholder='Enter Password'
                        required
                        onChange={(e) => setValues({...values, password : e.target.value})} 
                        className='form-control rounded-0'
                    />
                </div>
                <button className='btn btn-success w-100 mb-2'>Continue</button>
            </form>
            ) : (
            <form onSubmit={handleVerifyOtp}>
                <div className='mb-3'>
                    <label htmlFor="otp"><strong>OTP: <span className="text-danger">*</span></strong></label>
                    <input 
                        type="text" 
                        name='otp' 
                        id="otp"
                        autoComplete='one-time-code' 
                        placeholder='Enter OTP from email'
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)} 
                        className='form-control rounded-0'
                    />
                </div>
                <button className='btn btn-primary w-100 mb-2'>Verify OTP</button>
                <button type='button' className='btn btn-outline-secondary w-100' onClick={() => setRequireOtp(false)}>Back</button>
            </form>
            )}
            </div>
        </div>
    </div>
  )
}

export default Login