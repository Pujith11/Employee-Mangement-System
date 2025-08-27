import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const EmployeeDetail = () => {
    const [employee, setEmployee] = useState([])
    const [category, setCategory] = useState("")
    const {id} = useParams()
    const navigate = useNavigate()
    
    useEffect(() => {
        axios.get('http://localhost:3000/employee/detail/'+id)
        .then(result => {
            setEmployee(result.data[0])
            // Fetch category name for this employee
            if (result.data[0] && result.data[0].category_id) {
                axios.get('http://localhost:3000/auth/category')
                .then(catResult => {
                    if (catResult.data.Status) {
                        const empCategory = catResult.data.Result.find(cat => cat.id == result.data[0].category_id)
                        if (empCategory) {
                            setCategory(empCategory.name)
                        }
                    }
                }).catch(err => console.log(err))
            }
        })
        .catch(err => console.log(err))
    }, [id])

    const handleLogout = () => {
        axios.get('http://localhost:3000/employee/logout')
        .then(result => {
          if(result.data.Status) {
            localStorage.removeItem("valid")
            navigate('/')
          }
        }).catch(err => console.log(err))
      }

    const handleEditProfile = () => {
        navigate(`/employee/edit/${id}`)
    }

  return (
    <div className="min-vh-100 bg-light">
        {/* Header */}
        <div className="bg-primary text-white p-3 shadow">
            <div className="container">
                <div className="d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">
                        <i className="bi bi-person-circle me-2"></i>
                        Employee Portal
                    </h4>
                    <button className="btn btn-outline-light" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2"></i>
                        Logout
                    </button>
                </div>
            </div>
        </div>

        {/* Main Content */}
        <div className="container mt-4">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    {/* Welcome Section */}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body text-center bg-gradient-primary text-white rounded">
                            <h2 className="mb-2">Welcome Back!</h2>
                            <p className="mb-0 opacity-75">Manage your profile and view your information</p>
                        </div>
                    </div>

                    {/* Profile Card */}
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white border-0">
                            <h5 className="mb-0">
                                <i className="bi bi-person-badge me-2 text-primary"></i>
                                Employee Profile
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                {/* Profile Image */}
                                <div className="col-md-4 text-center mb-4">
                                    <div className="position-relative">
                                        <img 
                                            src={`http://localhost:3000/Images/${employee.image}`} 
                                            className="img-fluid rounded-circle shadow"
                                            style={{width: '200px', height: '200px', objectFit: 'cover'}}
                                            alt="Employee Profile"
                                        />
                                        <div className="position-absolute bottom-0 end-0">
                                            <span className="badge bg-success p-2">
                                                <i className="bi bi-check-circle"></i>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Profile Details */}
                                <div className="col-md-8">
                                    <div className="row g-3">
                                        <div className="col-12">
                                            <label className="form-label text-muted small">Full Name</label>
                                            <div className="form-control-plaintext fw-bold fs-5">
                                                {employee.name}
                                            </div>
                                        </div>
                                        
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Email Address</label>
                                            <div className="form-control-plaintext">
                                                <i className="bi bi-envelope me-2 text-primary"></i>
                                                {employee.email}
                                            </div>
                                        </div>
                                        
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Designation</label>
                                            <div className="form-control-plaintext">
                                                <i className="bi bi-briefcase me-2 text-success"></i>
                                                {category || "Not Assigned"}
                                            </div>
                                        </div>
                                        
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Salary</label>
                                            <div className="form-control-plaintext">
                                                <i className="bi bi-currency-dollar me-2 text-warning"></i>
                                                ${employee.salary}
                                            </div>
                                        </div>
                                        
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Employee ID</label>
                                            <div className="form-control-plaintext">
                                                <i className="bi bi-hash me-2 text-info"></i>
                                                #{employee.id}
                                            </div>
                                        </div>
                                        
                                        <div className="col-12">
                                            <label className="form-label text-muted small">Address</label>
                                            <div className="form-control-plaintext">
                                                <i className="bi bi-geo-alt me-2 text-danger"></i>
                                                {employee.address}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="card-footer bg-white border-0 text-center">
                            <button className="btn btn-primary me-3" onClick={handleEditProfile}>
                                <i className="bi bi-pencil-square me-2"></i>
                                Edit Profile
                            </button>
                            <button className="btn btn-outline-secondary">
                                <i className="bi bi-download me-2"></i>
                                Download Profile
                            </button>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="row mt-4">
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm text-center">
                                <div className="card-body">
                                    <i className="bi bi-calendar-check text-success" style={{fontSize: '2rem'}}></i>
                                    <h6 className="mt-2">Days Worked</h6>
                                    <h4 className="text-success">365</h4>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm text-center">
                                <div className="card-body">
                                    <i className="bi bi-award text-warning" style={{fontSize: '2rem'}}></i>
                                    <h6 className="mt-2">Performance</h6>
                                    <h4 className="text-warning">A+</h4>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm text-center">
                                <div className="card-body">
                                    <i className="bi bi-clock text-info" style={{fontSize: '2rem'}}></i>
                                    <h6 className="mt-2">Next Review</h6>
                                    <h6 className="text-info">30 Days</h6>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Information Section */}
                    <div className="card border-0 shadow-sm mt-4">
                        <div className="card-header bg-white border-0">
                            <h6 className="mb-0">
                                <i className="bi bi-info-circle me-2 text-primary"></i>
                                About Employee Portal
                            </h6>
                        </div>
                        <div className="card-body">
                            <p className="text-muted mb-2">
                                Welcome to your personalized employee portal! Here you can:
                            </p>
                            <ul className="text-muted small">
                                <li>View and update your personal information</li>
                                <li>Access your employment details and designation</li>
                                <li>Manage your profile settings</li>
                                <li>Stay updated with company information</li>
                            </ul>
                            <div className="alert alert-info mt-3">
                                <i className="bi bi-lightbulb me-2"></i>
                                <strong>Tip:</strong> Keep your profile information up-to-date to ensure smooth communication and benefits processing.
                            </div>
                        </div>
        </div>
            </div>
            </div>
        </div>
    </div>
  )
}

export default EmployeeDetail