import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const EmployeeEditProfile = () => {
    const {id} = useParams()
    const [employee, setEmployee] = useState({
        name: "",
        email: "",
        password: "",
        newPassword: "",
        confirmPassword: "",
        address: "",
        salary: "",
        category_id: "",
        image: null
    })
    const [category, setCategory] = useState([])
    const [message, setMessage] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        // Fetch employee data
        if (id) {
            axios.get('http://localhost:3000/employee/detail/'+id)
            .then(result => {
                setEmployee({
                    ...employee,
                    name: result.data[0].name,
                    email: result.data[0].email,
                    address: result.data[0].address,
                    salary: result.data[0].salary,
                    category_id: result.data[0].category_id,
                    image: result.data[0].image
                })
            }).catch(err => console.log(err))
        }

        // Fetch categories
        axios.get('http://localhost:3000/auth/category')
        .then(result => {
            if(result.data.Status) {
                setCategory(result.data.Result);
            } else {
                setMessage(result.data.Error)
            }
        }).catch(err => console.log(err))
    }, [id])

    const handleSubmit = (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage("")

        // Validate passwords if changing
        if (employee.newPassword && employee.newPassword !== employee.confirmPassword) {
            setMessage("New passwords do not match!")
            setLoading(false)
            return
        }

        if (!id) {
            setMessage("Employee ID not found!")
            setLoading(false)
            return
        }

        // Prepare update data
        const updateData = {
            name: employee.name.trim(),
            email: employee.email.trim(),
            address: employee.address.trim(),
            salary: employee.salary.trim(),
            category_id: employee.category_id
        }

        // If password is being changed, include it
        if (employee.newPassword) {
            updateData.password = employee.newPassword
        }

        axios.put('http://localhost:3000/auth/edit_employee/'+id, updateData)
        .then(result => {
            if(result.data.Status) {
                setMessage("Profile updated successfully!")
                // Clear password fields
                setEmployee({
                    ...employee,
                    password: "",
                    newPassword: "",
                    confirmPassword: ""
                })
                setTimeout(() => {
                    navigate(`/employee_detail/${id}`)
                }, 2000)
            } else {
                setMessage(result.data.Error)
            }
        }).catch(err => {
            console.log(err);
            setMessage("Error updating profile. Please try again.");
        }).finally(() => {
            setLoading(false)
        })
    }

    const handleCancel = () => {
        if (id) {
            navigate(`/employee_detail/${id}`)
        } else {
            navigate('/')
        }
    }

    return (
        <div className="min-vh-100 bg-light">
            {/* Header */}
            <div className="bg-primary text-white p-3 shadow">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <h4 className="mb-0">
                            <i className="bi bi-pencil-square me-2"></i>
                            Edit Profile
                        </h4>
                        <button className="btn btn-outline-light" onClick={handleCancel}>
                            <i className="bi bi-arrow-left me-2"></i>
                            Back to Profile
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mt-4">
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        {/* Header Card */}
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-body text-center bg-gradient-primary text-white rounded">
                                <h2 className="mb-2">Edit Your Profile</h2>
                                <p className="mb-0 opacity-75">Update your information and keep your profile current</p>
                            </div>
                        </div>

                        {/* Message Alert */}
                        {message && (
                            <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'} alert-dismissible fade show`}>
                                <i className={`bi ${message.includes('successfully') ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
                                {message}
                                <button type="button" className="btn-close" onClick={() => setMessage("")}></button>
                            </div>
                        )}

                        {/* Edit Form */}
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-0">
                                <h5 className="mb-0">
                                    <i className="bi bi-person-gear me-2 text-primary"></i>
                                    Profile Information
                                </h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        {/* Name */}
                                        <div className="col-12">
                                            <label htmlFor="name" className="form-label">
                                                Full Name <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="name"
                                                value={employee.name}
                                                required
                                                onChange={(e) => setEmployee({...employee, name: e.target.value})}
                                            />
                                        </div>

                                        {/* Email */}
                                        <div className="col-md-6">
                                            <label htmlFor="email" className="form-label">
                                                Email Address <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                className="form-control"
                                                id="email"
                                                value={employee.email}
                                                required
                                                onChange={(e) => setEmployee({...employee, email: e.target.value})}
                                            />
                                            <div className="form-text">
                                                <i className="bi bi-info-circle me-1"></i>
                                                This email will be used for login and communications
                                            </div>
                                        </div>

                                        {/* Salary */}
                                        <div className="col-md-6">
                                            <label htmlFor="salary" className="form-label">
                                                Salary <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="salary"
                                                value={employee.salary}
                                                required
                                                onChange={(e) => setEmployee({...employee, salary: e.target.value})}
                                            />
                                        </div>

                                        {/* Address */}
                                        <div className="col-12">
                                            <label htmlFor="address" className="form-label">
                                                Address <span className="text-danger">*</span>
                                            </label>
                                            <textarea
                                                className="form-control"
                                                id="address"
                                                rows="3"
                                                value={employee.address}
                                                required
                                                onChange={(e) => setEmployee({...employee, address: e.target.value})}
                                            ></textarea>
                                        </div>

                                        {/* Category */}
                                        <div className="col-12">
                                            <label htmlFor="category" className="form-label">
                                                Designation <span className="text-danger">*</span>
                                            </label>
                                            <select
                                                className="form-select"
                                                id="category"
                                                value={employee.category_id}
                                                required
                                                onChange={(e) => setEmployee({...employee, category_id: e.target.value})}
                                            >
                                                <option value="">Please select a designation</option>
                                                {category.map((c) => (
                                                    <option key={c.id} value={c.id}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Password Change Section */}
                                        <div className="col-12">
                                            <div className="card border-info">
                                                <div className="card-header bg-info text-white">
                                                    <h6 className="mb-0">
                                                        <i className="bi bi-shield-lock me-2"></i>
                                                        Change Password (Optional)
                                                    </h6>
                                                </div>
                                                <div className="card-body">
                                                    <div className="row g-3">
                                                        <div className="col-md-6">
                                                            <label htmlFor="newPassword" className="form-label">
                                                                New Password
                                                            </label>
                                                            <input
                                                                type="password"
                                                                className="form-control"
                                                                id="newPassword"
                                                                value={employee.newPassword}
                                                                onChange={(e) => setEmployee({...employee, newPassword: e.target.value})}
                                                            />
                                                            <div className="form-text">
                                                                Leave blank if you don't want to change password
                                                            </div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <label htmlFor="confirmPassword" className="form-label">
                                                                Confirm New Password
                                                            </label>
                                                            <input
                                                                type="password"
                                                                className="form-control"
                                                                id="confirmPassword"
                                                                value={employee.confirmPassword}
                                                                onChange={(e) => setEmployee({...employee, confirmPassword: e.target.value})}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="col-12 text-center mt-4">
                                            <button 
                                                type="submit" 
                                                className="btn btn-primary me-3 px-4"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        Updating...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-check-circle me-2"></i>
                                                        Update Profile
                                                    </>
                                                )}
                                            </button>
                                            <button 
                                                type="button" 
                                                className="btn btn-outline-secondary px-4"
                                                onClick={handleCancel}
                                            >
                                                <i className="bi bi-x-circle me-2"></i>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Information Card */}
                        <div className="card border-0 shadow-sm mt-4">
                            <div className="card-header bg-white border-0">
                                <h6 className="mb-0">
                                    <i className="bi bi-lightbulb me-2 text-warning"></i>
                                    Important Notes
                                </h6>
                            </div>
                            <div className="card-body">
                                <div className="alert alert-warning mb-3">
                                    <i className="bi bi-exclamation-triangle me-2"></i>
                                    <strong>Security Notice:</strong> Your password will be securely encrypted when updated.
                                </div>
                                <ul className="text-muted small mb-0">
                                    <li>All fields marked with <span className="text-danger">*</span> are required</li>
                                    <li>Email changes will affect your login credentials</li>
                                    <li>Password changes are optional but recommended for security</li>
                                    <li>Profile updates are processed immediately</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default EmployeeEditProfile
