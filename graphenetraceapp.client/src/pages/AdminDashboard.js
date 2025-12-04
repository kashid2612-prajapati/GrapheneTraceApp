// src/pages/AdminDashboard.js

import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar.js';
import { Table, Button, Modal, Form, Tab, Tabs } from 'react-bootstrap';
import axios from 'axios';
import HistoryCard from '../components/HistoryCard.js';
import KPICard from '../components/KPICards.js';
import Heatmap from '../components/Heatmap.js';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [patients, setPatients] = useState([]);
    const [clinicians, setClinicians] = useState([]);
    const [error, setError] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', email: '', role: '' });
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedPatientId, setSelectedPatientId] = useState('');
    const [history, setHistory] = useState([]);
    const [selectedHistory, setSelectedHistory] = useState(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [userName, setUserName] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', role: 'patient', gender: '' });
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchData();
        fetchUserName();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, patientsRes, cliniciansRes] = await Promise.all([
                axios.get('http://localhost:5033/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('http://localhost:5033/api/admin/patients', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('http://localhost:5033/api/admin/clinicians', { headers: { Authorization: `Bearer ${token}` } }),
            ]);
            setUsers(usersRes.data);
            setPatients(patientsRes.data);
            setClinicians(cliniciansRes.data);
            setError('');
        } catch (err) {
            setError('Failed to load data');
            console.error(err);
        }
    };

    const fetchUserName = async () => {
        try {
            const userId = localStorage.getItem('userId');
            const response = await axios.get(`http://localhost:5033/api/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUserName(response.data.name || 'Admin');
        } catch (err) {
            console.error('Error fetching user name:', err);
            setUserName('Admin');
        }
    };

    const handlePatientSelect = async (patientId) => {
        setSelectedPatientId(patientId);
        if (patientId) {
            setHistoryLoading(true);
            try {
                const response = await axios.get(`http://localhost:5033/api/admin/history/${patientId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setHistory(response.data);
                setError('');
            } catch (err) {
                setError('Failed to load history');
                console.error(err);
            } finally {
                setHistoryLoading(false);
            }
        } else {
            setHistory([]);
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setEditForm({
            name: user.name,
            email: user.email,
            role: user.role,
        });
        setShowEditModal(true);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5033/api/admin/user/${editingUser.userId}`, editForm, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setShowEditModal(false);
            fetchData();
        } catch (err) {
            setError('Failed to update user');
            console.error(err);
        }
    };

    const handleCreateChange = (e) => {
        const { name, value } = e.target;
        setCreateForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5033/api/admin/user', createForm, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setShowCreateModal(false);
            setCreateForm({ name: '', email: '', password: '', role: 'patient', gender: '' });
            fetchData();
        } catch (err) {
            setError('Failed to create user');
            console.error(err);
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await axios.delete(`http://localhost:5033/api/admin/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            fetchData();
        } catch (err) {
            setError('Failed to delete user');
            console.error(err);
        }
    };

    const openHistoryModal = (historyItem) => {
        setSelectedHistory(historyItem);
        setShowHistoryModal(true);
    };

    const closeHistoryModal = () => {
        setShowHistoryModal(false);
        setSelectedHistory(null);
    };

    const parseHeatmapData = (heatmapDataJson) => {
        try {
            return JSON.parse(heatmapDataJson) || [];
        } catch (e) {
            console.error('Error parsing HeatmapData:', e);
            return [];
        }
    };

    const getGreeting = (userName) => {
        const hour = new Date().getHours();
        let timeGreeting = '';
        if (hour >= 5 && hour < 12) timeGreeting = 'Good Morning';
        else if (hour >= 12 && hour < 14) timeGreeting = 'Good Noon';
        else if (hour >= 14 && hour < 18) timeGreeting = 'Good Afternoon';
        else timeGreeting = 'Good Evening';
        return `Hello! ${timeGreeting}, ${userName}!`;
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
            <Sidebar role="admin" />
            <main className="flex-grow-1 p-5" style={{ position: 'relative', zIndex: 1 }}>
                <div className="text-center mb-5">
                    <h1 className="display-5 fw-bold text-primary" style={{
                        textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
                        fontFamily: 'Poppins, sans-serif'
                    }}>
                        <i className="bi bi-shield-check-fill me-3"></i>Admin Dashboard
                    </h1>
                    <p className="lead text-muted">Manage users, patients, and clinicians with ease.</p>
                </div>

                {/* Enhanced Greeting */}
                <div className="alert alert-info text-center mb-5 shadow-lg rounded-4" style={{
                    fontSize: '1.3rem',
                    fontWeight: 'bold',
                    background: 'rgba(23, 162, 184, 0.1)',
                    border: '1px solid rgba(23, 162, 184, 0.2)',
                    color: '#0c5460',
                    fontFamily: 'Poppins, sans-serif'
                }}>
                    <i className="bi bi-sunrise-fill me-2"></i>{getGreeting(userName)}
                </div>

                {error && (
                    <div className="alert alert-danger text-center shadow-lg rounded-4 mb-4" style={{
                        background: 'rgba(220, 53, 69, 0.1)',
                        border: '1px solid rgba(220, 53, 69, 0.2)',
                        color: '#721c24'
                    }}>
                        <i className="bi bi-exclamation-triangle-fill fs-1 mb-3"></i>
                        <h5>Oops!</h5>
                        <p className="mb-0">{error}</p>
                    </div>
                )}

                <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4 nav-pills nav-fill rounded-3 p-2" style={{ background: 'rgba(248, 249, 250, 0.8)' }}>
                    <Tab eventKey="overview" title={<><i className="bi bi-house-door me-2"></i>Overview</>}>
                        <div className="card shadow-lg mb-5 border-0 rounded-4" style={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(15px)'
                        }}>
                            <div className="card-header bg-success text-white rounded-top-4" style={{
                                background: 'linear-gradient(135deg, #28a745, #20c997)',
                                border: 'none'
                            }}>
                                <h5 className="mb-0 fw-bold">
                                    <i className="bi bi-person-plus-fill me-2"></i>Manage Users
                                </h5>
                            </div>
                            <div className="card-body">
                                <div className="d-grid mb-4">
                                    <Button
                                        variant="success"
                                        onClick={() => setShowCreateModal(true)}
                                        className="btn-lg rounded-pill shadow-lg fw-semibold"
                                        style={{
                                            background: 'linear-gradient(135deg, #28a745, #20c997)',
                                            border: 'none',
                                            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.transform = 'scale(1.02)';
                                            e.target.style.boxShadow = '0 10px 25px rgba(40, 167, 69, 0.3)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.transform = 'scale(1)';
                                            e.target.style.boxShadow = '0 5px 15px rgba(40, 167, 69, 0.2)';
                                        }}
                                    >
                                        <i className="bi bi-plus-circle me-2"></i>Create New User
                                    </Button>
                                </div>

                                <h6 className="fw-bold text-primary mb-3">
                                    <i className="bi bi-people-fill me-2"></i>All Users
                                </h6>
                                <div className="table-responsive">
                                    <Table striped bordered hover className="shadow-sm rounded-3 overflow-hidden">
                                        <thead className="table-dark">
                                            <tr>
                                                <th><i className="bi bi-hash me-1"></i>User ID</th>
                                                <th><i className="bi bi-person me-1"></i>Name</th>
                                                <th><i className="bi bi-envelope me-1"></i>Email</th>
                                                <th><i className="bi bi-person-badge me-1"></i>Role</th>
                                                <th><i className="bi bi-gear me-1"></i>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map(user => (
                                                <tr key={user.userId} style={{ transition: 'background-color 0.3s ease' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 123, 255, 0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                    <td className="fw-semibold">{user.userId}</td>
                                                    <td>{user.name}</td>
                                                    <td>{user.email}</td>
                                                    <td><span className="badge bg-primary">{user.role}</span></td>
                                                    <td>
                                                        <Button
                                                            variant="warning"
                                                            size="sm"
                                                            onClick={() => handleEdit(user)}
                                                            className="me-2 rounded-pill"
                                                            style={{ transition: 'transform 0.2s ease' }}
                                                            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                                            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                                        >
                                                            <i className="bi bi-pencil me-1"></i>Edit
                                                        </Button>
                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() => handleDelete(user.userId)}
                                                            className="rounded-pill"
                                                            style={{ transition: 'transform 0.2s ease' }}
                                                            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                                            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                                        >
                                                            <i className="bi bi-trash me-1"></i>Delete
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                </div>
                            </div>
                        </div>

                        <div className="row g-4">
                            <div className="col-md-6">
                                <div className="card shadow-lg border-0 rounded-4" style={{
                                    background: 'rgba(255, 255, 255, 0.95)',
                                    backdropFilter: 'blur(15px)'
                                }}>
                                    <div className="card-header bg-info text-white rounded-top-4" style={{
                                        background: 'linear-gradient(135deg, #17a2b8, #138496)',
                                        border: 'none'
                                    }}>
                                        <h6 className="mb-0 fw-bold">
                                            <i className="bi bi-person-heart me-2"></i>Patients
                                        </h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="table-responsive">
                                            <Table striped bordered hover className="mb-0">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th><i className="bi bi-hash me-1"></i>Patient ID</th>
                                                        <th><i className="bi bi-person me-1"></i>Name</th>
                                                        <th><i className="bi bi-envelope me-1"></i>Email</th>
                                                        <th><i className="bi bi-gender-ambiguous me-1"></i>Gender</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {patients.map(patient => (
                                                        <tr key={patient.patientId}>
                                                            <td className="fw-semibold">{patient.patientId}</td>
                                                            <td>{patient.name || 'N/A'}</td>
                                                            <td>{patient.email || 'N/A'}</td>
                                                            <td>{patient.gender}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="card shadow-lg border-0 rounded-4" style={{
                                    background: 'rgba(255, 255, 255, 0.95)',
                                    backdropFilter: 'blur(15px)'
                                }}>
                                    <div className="card-header bg-warning text-dark rounded-top-4" style={{
                                        background: 'linear-gradient(135deg, #ffc107, #e0a800)',
                                        border: 'none'
                                    }}>
                                        <h6 className="mb-0 fw-bold">
                                            <i className="bi bi-person-badge me-2"></i>Clinicians
                                        </h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="table-responsive">
                                            <Table striped bordered hover className="mb-0">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th><i className="bi bi-hash me-1"></i>Clinician ID</th>
                                                        <th><i className="bi bi-person me-1"></i>Name</th>
                                                        <th><i className="bi bi-envelope me-1"></i>Email</th>
                                                        <th><i className="bi bi-gender-ambiguous me-1"></i>Gender</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {clinicians.map(clinician => (
                                                        <tr key={clinician.clinicianId}>
                                                            <td className="fw-semibold">{clinician.clinicianId}</td>
                                                            <td>{clinician.name || 'N/A'}</td>
                                                            <td>{clinician.email || 'N/A'}</td>
                                                            <td>{clinician.gender}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Tab>

                    <Tab eventKey="history" title={<><i className="bi bi-clock-history me-2"></i>History</>}>
                        <div className="card shadow-lg border-0 rounded-4" style={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(15px)'
                        }}>
                            <div className="card-header bg-primary text-white rounded-top-4" style={{
                                background: 'linear-gradient(135deg, #007bff, #0056b3)',
                                border: 'none'
                            }}>
                                <h5 className="mb-0 fw-bold">
                                    <i className="bi bi-search me-2"></i>Patient History
                                </h5>
                            </div>
                            <div className="card-body">
                                <div className="mb-4">
                                    <label htmlFor="patient-select" className="form-label fw-semibold text-primary mb-2">
                                        <i className="bi bi-person me-2"></i>Select Patient</label>
                                    <select
                                        id="patient-select"
                                        className="form-select form-select-lg rounded-pill border-0 shadow-sm"
                                        value={selectedPatientId}
                                        onChange={(e) => handlePatientSelect(e.target.value)}
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    >
                                        <option value="">-- Select Patient --</option>
                                        {patients.map(patient => (
                                            <option key={patient.patientId} value={patient.patientId}>{patient.name || 'N/A'} (ID: {patient.patientId})</option>
                                        ))}
                                    </select>
                                </div>

                                {historyLoading && (
                                    <div className="text-center py-5">
                                        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                        <p className="mt-3 fs-5">Loading history...</p>
                                    </div>
                                )}

                                {selectedPatientId && !historyLoading && (
                                    <div>
                                        <h6 className="fw-bold text-primary mb-4">
                                            <i className="bi bi-clock-history me-2"></i>Measurement History
                                        </h6>
                                        {history.length > 0 ? (
                                            <div className="row g-4">
                                                {history.map(h => (
                                                    <div key={h.historyID} className="col-md-6 col-lg-4">
                                                        <HistoryCard
                                                            historyItem={h}
                                                            onClick={() => openHistoryModal(h)}
                                                            onSave={() => alert('Save not implemented for admin')}
                                                            onDelete={() => alert('Delete not implemented for admin')}
                                                            onDownload={() => {
                                                                const dataStr = JSON.stringify(h, null, 2);
                                                                const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
                                                                const linkElement = document.createElement('a');
                                                                linkElement.setAttribute('href', dataUri);
                                                                linkElement.setAttribute('download', `history_${h.historyID}.json`);
                                                                linkElement.click();
                                                            }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="alert alert-info text-center rounded-3 py-4">
                                                <i className="bi bi-info-circle-fill fs-1 mb-3 text-info"></i>
                                                <h5>No history available</h5>
                                                <p className="mb-0">This patient has no recorded measurements yet.</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </Tab>
                </Tabs>

                {/* Create User Modal */}
                <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} centered>
                    <Modal.Header closeButton className="bg-success text-white rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #28a745, #20c997)',
                        border: 'none'
                    }}>
                        <Modal.Title className="fw-bold">
                            <i className="bi bi-person-plus-fill me-2"></i>Create New User
                        </Modal.Title>
                    </Modal.Header>
                    <Form onSubmit={handleCreateSubmit}>
                        <Modal.Body className="p-4">
                            <Form.Group className="mb-3" controlId="formCreateName">
                                <Form.Label className="fw-semibold text-primary">
                                    <i className="bi bi-person me-2"></i>Name
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={createForm.name}
                                    onChange={handleCreateChange}
                                    required
                                    className="rounded-pill border-0 shadow-sm"
                                    style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="formCreateEmail">
                                <Form.Label className="fw-semibold text-primary">
                                    <i className="bi bi-envelope me-2"></i>Email
                                </Form.Label>
                                <Form.Control
                                    type="email"
                                    name="email"
                                    value={createForm.email}
                                    onChange={handleCreateChange}
                                    required
                                    className="rounded-pill border-0 shadow-sm"
                                    style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="formCreatePassword">
                                <Form.Label className="fw-semibold text-primary">
                                    <i className="bi bi-lock me-2"></i>Password
                                </Form.Label>
                                <Form.Control
                                    type="password"
                                    name="password"
                                    value={createForm.password}
                                    onChange={handleCreateChange}
                                    required
                                    className="rounded-pill border-0 shadow-sm"
                                    style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="formCreateRole">
                                <Form.Label className="fw-semibold text-primary">
                                    <i className="bi bi-person-badge me-2"></i>Role
                                </Form.Label>
                                <Form.Select
                                    name="role"
                                    value={createForm.role}
                                    onChange={handleCreateChange}
                                    required
                                    className="rounded-pill border-0 shadow-sm"
                                    style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                >
                                    <option value="patient">Patient</option>
                                    <option value="clinician">Clinician</option>
                                    <option value="admin">Admin</option>
                                </Form.Select>
                            </Form.Group>
                            {(createForm.role === 'patient' || createForm.role === 'clinician') && (
                                <Form.Group className="mb-3" controlId="formCreateGender">
                                    <Form.Label className="fw-semibold text-primary">
                                        <i className="bi bi-gender-ambiguous me-2"></i>Gender
                                    </Form.Label>
                                    <Form.Select
                                        name="gender"
                                        value={createForm.gender}
                                        onChange={handleCreateChange}
                                        required
                                        className="rounded-pill border-0 shadow-sm"
                                        style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </Form.Select>
                                </Form.Group>
                            )}
                        </Modal.Body>
                        <Modal.Footer className="bg-light rounded-bottom-4">
                            <Button
                                variant="secondary"
                                onClick={() => setShowCreateModal(false)}
                                className="rounded-pill"
                            >
                                <i className="bi bi-x-circle me-1"></i>Cancel
                            </Button>
                            <Button
                                variant="success"
                                type="submit"
                                className="rounded-pill"
                                style={{ background: 'linear-gradient(135deg, #28a745, #20c997)', border: 'none' }}
                            >
                                <i className="bi bi-check-circle me-1"></i>Create
                            </Button>
                        </Modal.Footer>
                    </Form>
                </Modal>

                {/* Edit Modal */}
                <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
                    <Modal.Header closeButton className="bg-warning text-dark rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #ffc107, #e0a800)',
                        border: 'none'
                    }}>
                        <Modal.Title className="fw-bold">
                            <i className="bi bi-pencil-fill me-2"></i>Edit User
                        </Modal.Title>
                    </Modal.Header>
                    <Form onSubmit={handleEditSubmit}>
                        <Modal.Body className="p-4">
                            <Form.Group className="mb-3" controlId="formName">
                                <Form.Label className="fw-semibold text-primary">
                                    <i className="bi bi-person me-2"></i>Name
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={editForm.name}
                                    onChange={handleEditChange}
                                    required
                                    className="rounded-pill border-0 shadow-sm"
                                    style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="formEmail">
                                <Form.Label className="fw-semibold text-primary">
                                    <i className="bi bi-envelope me-2"></i>Email
                                </Form.Label>
                                <Form.Control
                                    type="email"
                                    name="email"
                                    value={editForm.email}
                                    onChange={handleEditChange}
                                    required
                                    className="rounded-pill border-0 shadow-sm"
                                    style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="formRole">
                                <Form.Label className="fw-semibold text-primary">
                                    <i className="bi bi-person-badge me-2"></i>Role
                                </Form.Label>
                                <Form.Select
                                    name="role"
                                    value={editForm.role}
                                    onChange={handleEditChange}
                                    required
                                    className="rounded-pill border-0 shadow-sm"
                                    style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                                >
                                    <option value="patient">Patient</option>
                                    <option value="clinician">Clinician</option>
                                    <option value="admin">Admin</option>
                                </Form.Select>
                            </Form.Group>
                        </Modal.Body>
                        <Modal.Footer className="bg-light rounded-bottom-4">
                            <Button
                                variant="secondary"
                                onClick={() => setShowEditModal(false)}
                                className="rounded-pill"
                            >
                                <i className="bi bi-x-circle me-1"></i>Cancel
                            </Button>
                            <Button
                                variant="warning"
                                type="submit"
                                className="rounded-pill"
                                style={{ background: 'linear-gradient(135deg, #ffc107, #e0a800)', border: 'none' }}
                            >
                                <i className="bi bi-check-circle me-1"></i>Save
                            </Button>
                        </Modal.Footer>
                    </Form>
                </Modal>

                {/* History Modal */}
                {showHistoryModal && selectedHistory && (
                    <Modal show={showHistoryModal} onHide={closeHistoryModal} size="lg" centered>
                        <Modal.Header closeButton className="bg-primary text-white rounded-top-4" style={{
                            background: 'linear-gradient(135deg, #007bff, #0056b3)',
                            border: 'none'
                        }}>
                            <Modal.Title className="fw-bold">
                                <i className="bi bi-info-circle-fill me-2"></i>{new Date(selectedHistory.snapshotAt).toLocaleString()}
                            </Modal.Title>
                        </Modal.Header>
                        <Modal.Body className="p-4">
                            {selectedHistory.measurement ? (
                                <>
                                    <div className="row g-3 mb-4">
                                        <div className="col-md-4">
                                            <KPICard title="Peak Pressure" value={selectedHistory.measurement.peakPressure?.toFixed(2) || '0.00'} unit="mmHg" showPressureLevel={true} />
                                        </div>
                                        <div className="col-md-4">
                                            <KPICard title="Contact Area" value={selectedHistory.measurement.contactArea?.toFixed(2) || '0.00'} unit="%" showPressureLevel={false} />
                                        </div>
                                        <div className="col-md-4">
                                            <KPICard title="Average Pressure" value={selectedHistory.measurement.avgPressure?.toFixed(2) || '0.00'} unit="mmHg" showPressureLevel={false} />
                                        </div>
                                    </div>
                                    {parseHeatmapData(selectedHistory.measurement.heatmapData).length > 0 ? (
                                        <div className="text-center">
                                            <Heatmap values={parseHeatmapData(selectedHistory.measurement.heatmapData)} size={320} />
                                        </div>
                                    ) : (
                                        <div className="alert alert-warning text-center rounded-3">
                                            <i className="bi bi-exclamation-triangle-fill me-2"></i>No heatmap data available
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="alert alert-info text-center rounded-3">
                                    <i className="bi bi-info-circle-fill me-2"></i>No measurement data available
                                </div>
                            )}
                        </Modal.Body>
                    </Modal>
                )}
            </main>
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
