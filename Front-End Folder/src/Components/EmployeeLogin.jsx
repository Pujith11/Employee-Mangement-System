import React, { useState } from 'react'
import './style.css'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const EmployeeLogin = () => {
    const [values, setValues] = useState({
        email: '',
        password: ''
    })
    const [isOtpStep, setIsOtpStep] = useState(false)
    const [otp, setOtp] = useState('')
    const [error, setError] = useState(null)
    const navigate = useNavigate()
    axios.defaults.withCredentials = true;
    
    const handleSubmit = (event) => {
        event.preventDefault()
        
        if (!values.email.trim() || !values.password.trim()) {
            setError("Email and password are required");
            return;
        }
        
        axios.post('http://localhost:3000/employee/employee_login', {
            email: values.email.trim(),
            password: values.password
        })
        .then(result => {
            if (result.data?.requireOtp) {
                setIsOtpStep(true)
                setError(result.data.message || 'OTP sent to your email')
            } else if(result.data.loginStatus) {
                localStorage.setItem("valid", true)
                navigate('/employee_detail/'+result.data.id)
            } else {
                setError(result.data.Error)
            }
        })
        .catch(err => {
            console.log(err);
            setError("Login failed. Please try again.");
        })
    }

    const handleVerifyOtp = (event) => {
        event.preventDefault()
        if (!values.email.trim() || !otp.trim()) {
            setError('Email and OTP are required')
            return;
        }
        axios.post('http://localhost:3000/employee/verify_employee_otp', {
            email: values.email.trim(),
            otp: otp.trim()
        }).then(result => {
            if (result.data.loginStatus) {
                localStorage.setItem("valid", true)
                navigate('/employee_detail/'+result.data.id)
            } else {
                setError(result.data.Error || 'Invalid OTP')
            }
        }).catch(err => {
            console.log(err)
            setError('OTP verification failed. Please try again.')
        })
    }

  return (
    <div className='d-flex justify-content-center align-items-center vh-100 loginPage'>
        <div className='p-3 rounded w-25 border loginForm'>
            <div className='text-warning'>
                {error && error}
            </div>
            <h2>Login Page</h2>
            {!isOtpStep ? (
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
                    <button className='btn btn-success w-100 rounded-0 mb-2'>Log in</button>
                    <div className='mb-1'> 
                        <input type="checkbox" name="tick" id="tick" className='me-2'/>
                        <label htmlFor="tick">You are Agree with terms & conditions</label>
                    </div>
                </form>
            ) : (
                <form onSubmit={handleVerifyOtp}>
                    <div className='mb-3'>
                        <label htmlFor="email"><strong>Email</strong></label>
                        <input
                            type="email"
                            id="email"
                            className='form-control rounded-0'
                            value={values.email}
                            readOnly
                        />
                    </div>
                    <div className='mb-3'>
                        <label htmlFor="otp"><strong>Enter OTP: <span className="text-danger">*</span></strong></label>
                        <input
                            type="text"
                            id="otp"
                            placeholder='6-digit code'
                            required
                            onChange={(e) => setOtp(e.target.value)}
                            className='form-control rounded-0'
                        />
                    </div>
                    <button className='btn btn-primary w-100 rounded-0 mb-2'>Verify OTP</button>
                    <button type='button' className='btn btn-link p-0' onClick={() => { setIsOtpStep(false); setOtp(''); setError(null); }}>Back to login</button>
                </form>
            )}
        </div>
    </div>
  )
}

export default EmployeeLogin