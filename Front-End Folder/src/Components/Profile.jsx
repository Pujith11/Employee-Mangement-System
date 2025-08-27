import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'

const Profile = () => {
    const {id} = useParams()
    const location = useLocation()
    const [user, setUser] = useState({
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
    const [isAdmin, setIsAdmin] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        // Check if this is admin or employee context
        const checkContext = () => {
            if (location.pathname.includes('/dashboard/profile')) {
                setIsAdmin(true)
                // For admin, we need to get admin data instead of employee data
                fetchAdminData()
            } else {
                setIsAdmin(false)
                // For employee, fetch employee data
                if (id) {
                    fetchEmployeeData()
                }
            }
        }

        checkContext()

        // Fetch categories for both contexts
        axios.get('http://localhost:3000/auth/category')
        .then(result => {
            if(result.data.Status) {
                setCategory(result.data.Result);
            } else {
                setMessage(result.data.Error)
            }
        }).catch(err => console.log(err))
    }, [id, location.pathname])

    const fetchAdminData = () => {
        // Get admin data from localStorage
        const adminEmail = localStorage.getItem('adminEmail') || 'admin@example.com'
        
        setUser({
            ...user,
            name: 'Administrator', // Admin name is fixed
            email: adminEmail,
            address: 'N/A', // Admin address is not stored in DB
            salary: 'N/A',
            category_id: '',
            image: null
        })
    }

    const fetchEmployeeData = () => {
        axios.get('http://localhost:3000/employee/detail/'+id)
        .then(result => {
            setUser({
                ...user,
                name: result.data[0].name,
                email: result.data[0].email,
                address: result.data[0].address,
                salary: result.data[0].salary,
                category_id: result.data[0].category_id,
                image: result.data[0].image
            })
        }).catch(err => console.log(err))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage("")

        // Validate passwords if changing
        if (user.newPassword && user.newPassword !== user.confirmPassword) {
            setMessage("New passwords do not match!")
            setLoading(false)
            return
        }

        if (isAdmin) {
            // Handle admin profile update
            handleAdminUpdate()
        } else {
            // Handle employee profile update
            handleEmployeeUpdate()
        }
    }

    const handleAdminUpdate = () => {
        // Prepare admin update data - only email and password can be updated
        const updateData = {
            email: user.email.trim()
        }

        // If password is being changed, include it
        if (user.newPassword) {
            updateData.password = user.newPassword
        }

        axios.put('http://localhost:3000/auth/update_admin_profile', {
            email: user.email.trim(),
            ...(user.newPassword ? { password: user.newPassword } : {}),
            previousEmail: localStorage.getItem('adminEmail') || user.email.trim()
        })
        .then(result => {
            if(result.data.Status) {
                setMessage("Admin profile updated successfully!")
                // Clear password fields
                setUser({
                    ...user,
                    password: "",
                    newPassword: "",
                    confirmPassword: ""
                })
                // Update localStorage with new email if changed
                if (user.email !== localStorage.getItem('adminEmail')) {
                    localStorage.setItem('adminEmail', user.email)
                }
                setTimeout(() => {
                    navigate('/dashboard')
                }, 2000)
            } else {
                setMessage(result.data.Error)
            }
        }).catch(err => {
            console.log(err);
            setMessage("Error updating admin profile. Please try again.");
        }).finally(() => {
            setLoading(false)
        })
    }

    const handleEmployeeUpdate = () => {
        if (!id) {
            setMessage("Employee ID not found!")
            setLoading(false)
            return
        }

        // Prepare update data
        const updateData = {
            name: user.name.trim(),
            email: user.email.trim(),
            address: user.address.trim(),
            salary: user.salary.trim(),
            category_id: user.category_id
        }

        // If password is being changed, include it
        if (user.newPassword) {
            updateData.password = user.newPassword
        }

        axios.put('http://localhost:3000/auth/edit_employee/'+id, updateData)
        .then(result => {
            if(result.data.Status) {
                setMessage("Profile updated successfully!")
                // Clear password fields
                setUser({
                    ...user,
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
        if (isAdmin) {
            navigate('/dashboard')
        } else if (id) {
            navigate(`/employee_detail/${id}`)
        } else {
            navigate('/')
        }
    }

    const getBackToProfilePath = () => {
        if (isAdmin) {
            return '/dashboard'
        } else if (id) {
            return `/employee_detail/${id}`
        } else {
            return '/'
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
                            {isAdmin ? 'Admin Profile' : 'Edit Profile'}
                        </h4>
                        <button className="btn btn-outline-light" onClick={handleCancel}>
                            <i className="bi bi-arrow-left me-2"></i>
                            {isAdmin ? 'Back to Dashboard' : 'Back to Profile'}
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
                                <h2 className="mb-2">
                                    {isAdmin ? 'Admin Profile Management' : 'Edit Your Profile'}
                                </h2>
                                <p className="mb-0 opacity-75">
                                    {isAdmin 
                                        ? 'Manage your administrative profile and settings' 
                                        : 'Update your information and keep your profile current'
                                    }
                                </p>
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
                                    {isAdmin ? 'Administrative Information' : 'Profile Information'}
                                </h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        {/* Name - Read only for admin */}
                                        <div className="col-12">
                                            <label htmlFor="name" className="form-label">
                                                Full Name
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="name"
                                                value={user.name}
                                                disabled={isAdmin}
                                                readOnly={isAdmin}
                                                style={isAdmin ? {backgroundColor: '#f8f9fa', cursor: 'not-allowed'} : {}}
                                            />
                                            {isAdmin && (
                                                <div className="form-text text-muted">
                                                    <i className="bi bi-info-circle me-1"></i>
                                                    Admin name cannot be changed
                                                </div>
                                            )}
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
                                                value={user.email}
                                                required
                                                onChange={(e) => setUser({...user, email: e.target.value})}
                                            />
                                            <div className="form-text">
                                                <i className="bi bi-info-circle me-1"></i>
                                                {isAdmin 
                                                    ? "This is the only editable field for admin profiles" 
                                                    : "This email will be used for login and communications"
                                                }
                                            </div>
                                        </div>

                                        {/* Salary - Only for employees */}
                                        {!isAdmin && (
                                            <div className="col-md-6">
                                                <label htmlFor="salary" className="form-label">
                                                    Salary <span className="text-danger">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    id="salary"
                                                    value={user.salary}
                                                    required
                                                    onChange={(e) => setUser({...user, salary: e.target.value})}
                                                />
                                            </div>
                                        )}

                                        {/* Address - Read only for admin */}
                                        <div className="col-12">
                                            <label htmlFor="address" className="form-label">
                                                Address {!isAdmin && <span className="text-danger">*</span>}
                                            </label>
                                            <textarea
                                                className="form-control"
                                                id="address"
                                                rows="3"
                                                value={user.address}
                                                required={!isAdmin}
                                                disabled={isAdmin}
                                                readOnly={isAdmin}
                                                style={isAdmin ? {backgroundColor: '#f8f9fa', cursor: 'not-allowed'} : {}}
                                                onChange={!isAdmin ? (e) => setUser({...user, address: e.target.value}) : undefined}
                                            ></textarea>
                                            {isAdmin && (
                                                <div className="form-text text-muted">
                                                    <i className="bi bi-info-circle me-1"></i>
                                                    Admin address is not stored in the database
                                                </div>
                                            )}
                                        </div>

                                        {/* Category - Only for employees */}
                                        {!isAdmin && (
                                            <div className="col-12">
                                                <label htmlFor="category" className="form-label">
                                                    Designation <span className="text-danger">*</span>
                                                </label>
                                                <select
                                                    className="form-select"
                                                    id="category"
                                                    value={user.category_id}
                                                    required
                                                    onChange={(e) => setUser({...user, category_id: e.target.value})}
                                                >
                                                    <option value="">Please select a designation</option>
                                                    {category.map((c) => (
                                                        <option key={c.id} value={c.id}>{c.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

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
                                                                value={user.newPassword}
                                                                onChange={(e) => setUser({...user, newPassword: e.target.value})}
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
                                                                value={user.confirmPassword}
                                                                onChange={(e) => setUser({...user, confirmPassword: e.target.value})}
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
                                    {isAdmin && (
                                        <>
                                            <li>Admin profiles have limited editing capabilities</li>
                                            <li>Only email and password can be updated for admin accounts</li>
                                            <li>Name and address are display-only for admin profiles</li>
                                        </>
                                    )}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
  )
}

export default Profile