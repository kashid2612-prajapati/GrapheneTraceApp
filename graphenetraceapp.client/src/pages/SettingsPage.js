// src/pages/SettingsPage.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar.js';

const SettingsPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeSection, setActiveSection] = useState('profile');
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    useEffect(() => {
        console.log('SettingsPage: useEffect called');
        console.log('SettingsPage: userId:', userId);
        console.log('SettingsPage: token:', !!token);
        console.log('SettingsPage: role:', role);
        if (userId && token) {
            fetchUserProfile();
        }
    }, [userId, token]);

    const fetchUserProfile = async () => {
        console.log('SettingsPage: Fetching profile for userId:', userId, 'role:', role);
        try {
            const response = await axios.get(`http://localhost:5033/api/profile/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('SettingsPage: Profile response:', response.data);
            setFormData(response.data);
        } catch (err) {
            console.error('SettingsPage: Error fetching profile:', err);
            setError('Failed to load profile data.');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        // Clear errors on change
        if (error) setError('');
        if (success) setSuccess('');
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            return 'Name is required.';
        }
        if (!formData.email.trim()) {
            return 'Email is required.';
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            return 'Please enter a valid email address.';
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setSaving(true);
            await axios.put(`http://localhost:5033/api/profile/${userId}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Profile updated successfully!');
            fetchUserProfile(); // Refresh data
        } catch (err) {
            console.error('SettingsPage: Error updating profile:', err);
            setError('Failed to update profile. Try again later.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="d-flex min-vh-100" style={{
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c9e6ff 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Subtle background animation */}
            <div style={{
                position: 'absolute',
                top: '10%',
                right: '10%',
                width: '300px',
                height: '300px',
                background: 'rgba(102, 126, 234, 0.1)',
                borderRadius: '50%',
                animation: 'float 10s ease-in-out infinite'
            }}></div>
            <Sidebar role={role} />
            <div className="d-flex flex-grow-1">
                {/* Enhanced Sidebar */}
                <div className="bg-white shadow-lg p-4" style={{
                    width: '320px',
                    minHeight: '100vh',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(15px)',
                    borderRight: '1px solid rgba(0, 123, 255, 0.1)'
                }}>
                    <h4 className="fw-bold text-primary mb-4" style={{
                        fontFamily: 'Poppins, sans-serif',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                    }}>
                        <i className="bi bi-gear-fill me-2"></i>Settings
                    </h4>
                    <ul className="list-group list-group-flush">
                        <li className="list-group-item border-0 px-0 py-2">
                            <button
                                className={`btn btn-link text-decoration-none fw-semibold px-3 py-2 rounded-3 w-100 text-start ${activeSection === 'profile'
                                        ? 'bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25'
                                        : 'text-muted'
                                    }`}
                                onClick={() => setActiveSection('profile')}
                                style={{
                                    transition: 'all 0.3s ease',
                                    fontSize: '1rem'
                                }}
                                onMouseEnter={(e) => {
                                    if (activeSection !== 'profile') {
                                        e.target.style.backgroundColor = 'rgba(0, 123, 255, 0.05)';
                                        e.target.style.color = '#007bff';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (activeSection !== 'profile') {
                                        e.target.style.backgroundColor = 'transparent';
                                        e.target.style.color = '#6c757d';
                                    }
                                }}
                            >
                                <i className="bi bi-person-circle me-2"></i>Edit Profile
                            </button>
                        </li>
                        {/* Placeholder for future sections */}
                        <li className="list-group-item border-0 px-0 py-2">
                            <button
                                className="btn btn-link text-decoration-none fw-semibold px-3 py-2 rounded-3 w-100 text-start text-muted"
                                disabled
                                style={{ cursor: 'not-allowed' }}
                            >
                                <i className="bi bi-shield-lock me-2"></i>Security (Coming Soon)
                            </button>
                        </li>
                        <li className="list-group-item border-0 px-0 py-2">
                            <button
                                className="btn btn-link text-decoration-none fw-semibold px-3 py-2 rounded-3 w-100 text-start text-muted"
                                disabled
                                style={{ cursor: 'not-allowed' }}
                            >
                                <i className="bi bi-bell me-2"></i>Notifications (Coming Soon)
                            </button>
                        </li>
                    </ul>
                </div>

                {/* Main Content */}
                <div className="flex-grow-1 p-5" style={{ position: 'relative', zIndex: 1 }}>
                    {activeSection === 'profile' && (
                        <div className="container-fluid">
                            <div className="row justify-content-center">
                                <div className="col-lg-8 col-xl-6">
                                    <div className="card shadow-lg border-0 rounded-4" style={{
                                        background: 'rgba(255, 255, 255, 0.95)',
                                        backdropFilter: 'blur(15px)',
                                        border: '1px solid rgba(255, 255, 255, 0.2)'
                                    }}>
                                        <div className="card-header bg-primary text-white rounded-top-4" style={{
                                            background: 'linear-gradient(135deg, #007bff, #0056b3)',
                                            border: 'none',
                                            padding: '2rem'
                                        }}>
                                            <h2 className="mb-0 fw-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
                                                <i className="bi bi-person-fill me-3"></i>Edit Profile
                                            </h2>
                                            <p className="mb-0 mt-2 opacity-75">Update your personal information</p>
                                        </div>
                                        <div className="card-body p-5">
                                            <form onSubmit={handleSubmit} noValidate>
                                                <div className="mb-4">
                                                    <label className="form-label fw-semibold text-primary mb-2" htmlFor="name">
                                                        <i className="bi bi-person me-2"></i>Name *
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg rounded-pill border-0 shadow-sm"
                                                        id="name"
                                                        name="name"
                                                        type="text"
                                                        value={formData.name || ''}
                                                        onChange={handleChange}
                                                        disabled={saving}
                                                        required
                                                        style={{
                                                            background: 'rgba(255, 255, 255, 0.8)',
                                                            transition: 'box-shadow 0.3s ease, border-color 0.3s ease'
                                                        }}
                                                        onFocus={(e) => {
                                                            e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)';
                                                            e.target.style.borderColor = '#007bff';
                                                        }}
                                                        onBlur={(e) => {
                                                            e.target.style.boxShadow = 'none';
                                                            e.target.style.borderColor = '#dee2e6';
                                                        }}
                                                    />
                                                </div>

                                                <div className="mb-4">
                                                    <label className="form-label fw-semibold text-primary mb-2" htmlFor="email">
                                                        <i className="bi bi-envelope me-2"></i>Email *
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg rounded-pill border-0 shadow-sm"
                                                        id="email"
                                                        name="email"
                                                        type="email"
                                                        value={formData.email || ''}
                                                        onChange={handleChange}
                                                        disabled={saving}
                                                        required
                                                        style={{
                                                            background: 'rgba(255, 255, 255, 0.8)',
                                                            transition: 'box-shadow 0.3s ease, border-color 0.3s ease'
                                                        }}
                                                        onFocus={(e) => {
                                                            e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)';
                                                            e.target.style.borderColor = '#007bff';
                                                        }}
                                                        onBlur={(e) => {
                                                            e.target.style.boxShadow = '0 0 0 0.2rem rgba(255, 255, 255, 0)';
                                                            e.target.style.borderColor = '#dee2e6';
                                                        }}
                                                    />
                                                </div>

                                                {error && (
                                                    <div className="alert alert-danger rounded-3 shadow-sm mb-4" style={{
                                                        background: 'rgba(220, 53, 69, 0.1)',
                                                        border: '1px solid rgba(220, 53, 69, 0.2)',
                                                        color: '#721c24'
                                                    }}>
                                                        <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
                                                    </div>
                                                )}

                                                {success && (
                                                    <div className="alert alert-success rounded-3 shadow-sm mb-4" style={{
                                                        background: 'rgba(40, 167, 69, 0.1)',
                                                        border: '1px solid rgba(40, 167, 69, 0.2)',
                                                        color: '#155724'
                                                    }}>
                                                        <i className="bi bi-check-circle-fill me-2"></i>{success}
                                                    </div>
                                                )}

                                                <div className="d-grid">
                                                    <button
                                                        type="submit"
                                                        className="btn btn-primary btn-lg rounded-pill shadow-lg fw-semibold"
                                                        disabled={saving}
                                                        style={{
                                                            background: 'linear-gradient(135deg, #007bff, #0056b3)',
                                                            border: 'none',
                                                            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                                            fontSize: '1.1rem',
                                                            padding: '0.75rem 2rem'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.target.style.transform = 'scale(1.02)';
                                                            e.target.style.boxShadow = '0 10px 25px rgba(0, 123, 255, 0.3)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.target.style.transform = 'scale(1)';
                                                            e.target.style.boxShadow = '0 5px 15px rgba(0, 123, 255, 0.2)';
                                                        }}
                                                    >
                                                        {saving ? (
                                                            <>
                                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                                Saving...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <i className="bi bi-check-circle me-2"></i>Update Profile
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
            `}</style>
        </div>
    );
};

export default SettingsPage;
