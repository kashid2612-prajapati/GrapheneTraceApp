// src/components/Login.js

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import logo from '../assets/logo.png'; // Import the logo image

const Login = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('login');
    const [loginData, setLoginData] = useState({
        username: '',
        password: ''
    });
    const [registerData, setRegisterData] = useState({
        name: '',
        email: '',
        password: '',
        gender: '',
        role: 'patient'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const tabIndicatorRef = useRef(null);
    const loginTabRef = useRef(null);
    const registerTabRef = useRef(null);

    useEffect(() => {
        updateTabIndicator();
    }, [activeTab]);

    const updateTabIndicator = () => {
        const activeTabRef = activeTab === 'login' ? loginTabRef : registerTabRef;
        if (tabIndicatorRef.current && activeTabRef.current) {
            const { offsetLeft, offsetWidth } = activeTabRef.current;
            tabIndicatorRef.current.style.left = `${offsetLeft}px`;
            tabIndicatorRef.current.style.width = `${offsetWidth}px`;
        }
    };

    const handleLoginChange = (e) => {
        const { name, value } = e.target;
        setLoginData({
            ...loginData,
            [name]: value
        });
    };

    const handleRegisterChange = (e) => {
        const { name, value } = e.target;
        setRegisterData({
            ...registerData,
            [name]: value
        });
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:5033/api/auth/login', {
                username: loginData.username,
                password: loginData.password,
            });

            const { token, role, userId, name } = response.data;
            localStorage.setItem('token', token);
            localStorage.setItem('role', role.toLowerCase());
            localStorage.setItem('userId', userId);
            localStorage.setItem('userName', name);

            setLoading(false);
            navigate(`/${role.toLowerCase()}-dashboard`);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
            setLoading(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const endpoint = registerData.role === 'patient' ? '/api/patient/register-patient' : '/api/patient/register-clinician';
        const payload = {
            Name: registerData.name,
            Email: registerData.email,
            Password: registerData.password,
            Gender: registerData.gender,
            // Role is used to determine endpoint, but not included in payload unless backend requires it.
        };

        try {
            await axios.post(`http://localhost:5033${endpoint}`, payload);
            alert(`${registerData.role.charAt(0).toUpperCase() + registerData.role.slice(1)} registered successfully!`);
            setLoading(false);
            setActiveTab('login'); // Switch to login tab after successful registration
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated background elements for aesthetics */}
            <div style={{
                position: 'absolute',
                top: '10%',
                left: '10%',
                width: '200px',
                height: '200px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                animation: 'float 6s ease-in-out infinite'
            }}></div>
            <div style={{
                position: 'absolute',
                bottom: '10%',
                right: '10%',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                animation: 'float 8s ease-in-out infinite reverse'
            }}></div>

            <div className="card shadow-lg p-5" style={{
                maxWidth: '500px',
                width: '100%',
                borderRadius: '25px',
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                transform: 'translateY(0)',
                transition: 'transform 0.3s ease'
            }}>
                <div className="text-center mb-4">
                    <img src={logo} alt="Graphene Trace Logo" style={{
                        maxHeight: '100px',
                        marginBottom: '15px',
                        filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1))'
                    }} />
                    <h2 className="text-primary fw-bold mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>Welcome Back</h2>
                    <p className="text-muted" style={{ fontSize: '0.95rem' }}>Login or Register for advanced health monitoring</p>
                </div>
                {error && <div className="alert alert-danger rounded-pill text-center" style={{
                    background: 'linear-gradient(45deg, #ff6b6b, #ee5a24)',
                    color: 'white',
                    border: 'none'
                }}>{error}</div>}

                {/* Custom Tab Design */}
                <div className="position-relative mb-4">
                    <div className="d-flex justify-content-center" style={{
                        background: 'rgba(0, 123, 255, 0.1)',
                        borderRadius: '50px',
                        padding: '5px',
                        position: 'relative'
                    }}>
                        <button
                            ref={loginTabRef}
                            className={`flex-fill btn rounded-pill fw-semibold ${activeTab === 'login' ? 'text-white' : 'text-primary'}`}
                            onClick={() => setActiveTab('login')}
                            style={{
                                background: activeTab === 'login' ? 'linear-gradient(45deg, #007bff, #0056b3)' : 'transparent',
                                border: 'none',
                                transition: 'all 0.3s ease',
                                zIndex: 2,
                                position: 'relative'
                            }}
                        >
                            <i className="bi bi-box-arrow-in-right me-2"></i>Login
                        </button>
                        <button
                            ref={registerTabRef}
                            className={`flex-fill btn rounded-pill fw-semibold ${activeTab === 'register' ? 'text-white' : 'text-danger'}`}
                            onClick={() => setActiveTab('register')}
                            style={{
                                background: activeTab === 'register' ? 'linear-gradient(45deg, #dc3545, #c82333)' : 'transparent',
                                border: 'none',
                                transition: 'all 0.3s ease',
                                zIndex: 2,
                                position: 'relative'
                            }}
                        >
                            <i className="bi bi-person-plus me-2"></i>Register
                        </button>
                        {/* Sliding Indicator */}
                        <div
                            ref={tabIndicatorRef}
                            style={{
                                position: 'absolute',
                                bottom: '5px',
                                height: 'calc(100% - 10px)',
                                background: 'rgba(255, 255, 255, 0.3)',
                                borderRadius: '45px',
                                transition: 'left 0.3s ease, width 0.3s ease',
                                zIndex: 1
                            }}
                        ></div>
                    </div>
                </div>

                <div className="tab-content">
                    {activeTab === 'login' && (
                        <div className="tab-pane fade show active" id="login" role="tabpanel">
                            <form onSubmit={handleLoginSubmit} noValidate>
                                <div className="mb-4">
                                    <label htmlFor="username" className="form-label fw-semibold text-primary">
                                        <i className="bi bi-envelope-fill me-2"></i>Email Address
                                    </label>
                                    <input
                                        type="text"
                                        id="username"
                                        name="username"
                                        className="form-control form-control-lg rounded-pill border-0 shadow-sm"
                                        placeholder="Enter your email"
                                        value={loginData.username}
                                        onChange={handleLoginChange}
                                        disabled={loading}
                                        required
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    />
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="password" className="form-label fw-semibold text-primary">
                                        <i className="bi bi-lock-fill me-2"></i>Password
                                    </label>
                                    <input
                                        type="password"
                                        id="password"
                                        name="password"
                                        className="form-control form-control-lg rounded-pill border-0 shadow-sm"
                                        placeholder="Enter your password"
                                        value={loginData.password}
                                        onChange={handleLoginChange}
                                        disabled={loading}
                                        required
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary btn-lg w-100 rounded-pill mb-3 shadow-lg" disabled={loading} style={{
                                    background: 'linear-gradient(45deg, #007bff, #0056b3)',
                                    border: 'none',
                                    transition: 'transform 0.2s ease'
                                }} onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'} onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}>
                                    {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Logging in...</> : <><i className="bi bi-box-arrow-in-right me-2"></i>Login</>}
                                </button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'register' && (
                        <div className="tab-pane fade show active" id="register" role="tabpanel">
                            <form onSubmit={handleRegisterSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-danger">
                                        <i className="bi bi-tag-fill me-2"></i>Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={registerData.name}
                                        onChange={handleRegisterChange}
                                        className="form-control rounded-pill border-0 shadow-sm"
                                        placeholder="Enter your full name"
                                        required
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-danger">
                                        <i className="bi bi-envelope-fill me-2"></i>Email Address
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={registerData.email}
                                        onChange={handleRegisterChange}
                                        className="form-control rounded-pill border-0 shadow-sm"
                                        placeholder="Enter your email"
                                        required
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-danger">
                                        <i className="bi bi-lock-fill me-2"></i>Password
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={registerData.password}
                                        onChange={handleRegisterChange}
                                        className="form-control rounded-pill border-0 shadow-sm"
                                        placeholder="Create a password"
                                        required
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-danger">
                                        <i className="bi bi-gender-ambiguous me-2"></i>Gender
                                    </label>
                                    <select
                                        name="gender"
                                        value={registerData.gender}
                                        onChange={handleRegisterChange}
                                        className="form-select rounded-pill border-0 shadow-sm"
                                        required
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="mb-4">
                                    <label className="form-label fw-semibold text-danger">
                                        <i className="bi bi-person-fill me-2"></i>Role
                                    </label>
                                    <select
                                        name="role"
                                        value={registerData.role}
                                        onChange={handleRegisterChange}
                                        className="form-select rounded-pill border-0 shadow-sm"
                                        required
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    >
                                        <option value="patient">Patient</option>
                                        <option value="clinician">Clinician</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-danger btn-lg w-100 rounded-pill shadow-lg" disabled={loading} style={{
                                    background: 'linear-gradient(45deg, #dc3545, #c82333)',
                                    border: 'none',
                                    transition: 'transform 0.2s ease'
                                }} onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'} onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}>
                                    {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Registering...</> : <><i className="bi bi-person-plus me-2"></i>Register</>}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>

            {/* Custom CSS for animations */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
            `}</style>
        </div>
    );
};

export default Login;
