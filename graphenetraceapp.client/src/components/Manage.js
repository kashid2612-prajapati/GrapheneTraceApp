// src/pages/Manage.js

import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar.js';
import { Table, Button, Modal, Form, InputGroup } from 'react-bootstrap';
import axios from 'axios';

const Manage = () => {
    const [patients, setPatients] = useState([]);
    const [clinicians, setClinicians] = useState([]);
    const [showAllocateModal, setShowAllocateModal] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [selectedClinicians, setSelectedClinicians] = useState([]);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredPatients, setFilteredPatients] = useState([]);
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchPatients();
        fetchClinicians();
    }, []);

    useEffect(() => {
        setFilteredPatients(
            patients.filter(patient =>
                patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                patient.patientId.toString().includes(searchTerm)
            )
        );
    }, [patients, searchTerm]);

    const fetchPatients = async () => {
        try {
            const response = await axios.get('http://localhost:5033/api/admin/patients', {
                headers: { Authorization: `Bearer ${token}` },
            });
            setPatients(response.data);
        } catch (err) {
            setError('Failed to load patients');
        }
    };

    const fetchClinicians = async () => {
        try {
            const response = await axios.get('http://localhost:5033/api/admin/clinicians', {
                headers: { Authorization: `Bearer ${token}` },
            });
            setClinicians(response.data);
        } catch (err) {
            setError('Failed to load clinicians');
        }
    };

    const toggleBlockPatient = async (patientId) => {
        try {
            await axios.post(`http://localhost:5033/api/admin/blockpatient/${patientId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchPatients();
        } catch {
            setError('Failed to toggle block status');
        }
    };

    const deletePatient = async (patientId) => {
        if (!window.confirm('Are you sure you want to delete this patient?')) return;
        try {
            await axios.delete(`http://localhost:5033/api/admin/user/${patientId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            fetchPatients();
        } catch (err) {
            setError('Failed to delete patient');
        }
    };

    const openAllocateModal = (patient) => {
        setSelectedPatient(patient);
        setSelectedClinicians([]);
        setShowAllocateModal(true);
    };

    const closeAllocateModal = () => {
        setShowAllocateModal(false);
        setSelectedPatient(null);
        setSelectedClinicians([]);
    };

    const toggleClinician = (clinicianId) => {
        setSelectedClinicians(prev =>
            prev.includes(clinicianId) ? prev.filter(id => id !== clinicianId) : [...prev, clinicianId]
        );
    };

    const allocateClinicians = async () => {
        if (!selectedPatient) {
            alert('No patient selected');
            return;
        }
        if (selectedClinicians.length === 0) {
            alert('Please select at least one clinician');
            return;
        }
        try {
            for (const clinicianId of selectedClinicians) {
                await axios.post('http://localhost:5033/api/admin/allocate', {
                    ClinicianID: clinicianId,
                    PatientID: selectedPatient.patientId || selectedPatient.PatientID,
                }, { headers: { Authorization: `Bearer ${token}` } });
            }
            closeAllocateModal();
            alert('Allocation successful');
            fetchPatients();
            fetchClinicians();
        } catch (err) {
            console.error('Allocation error:', err);
            setError('Failed to allocate patient. Check console for details.');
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
            <Sidebar role="admin" />
            <main className="flex-grow-1 p-5" style={{ position: 'relative', zIndex: 1 }}>
                <div className="text-center mb-5">
                    <h1 className="display-5 fw-bold text-primary" style={{
                        textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
                        fontFamily: 'Poppins, sans-serif'
                    }}>
                        <i className="bi bi-people-fill me-3"></i>Manage Patients
                    </h1>
                    <p className="lead text-muted">Administer patient allocations and statuses efficiently.</p>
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

                {/* Search Section */}
                <div className="card shadow-lg mb-5 border-0 rounded-4" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(15px)'
                }}>
                    <div className="card-header bg-info text-white rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #17a2b8, #138496)',
                        border: 'none'
                    }}>
                        <h5 className="mb-0 fw-bold">
                            <i className="bi bi-search me-2"></i>Search Patients
                        </h5>
                    </div>
                    <div className="card-body p-4">
                        <InputGroup>
                            <InputGroup.Text className="bg-light border-0 rounded-start-pill">
                                <i className="bi bi-search text-primary"></i>
                            </InputGroup.Text>
                            <Form.Control
                                type="text"
                                placeholder="Search by name or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="border-0 rounded-end-pill shadow-sm"
                                style={{ background: 'rgba(255, 255, 255, 0.8)' }}
                            />
                        </InputGroup>
                    </div>
                </div>

                {/* Patient List */}
                <div className="card shadow-lg border-0 rounded-4" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(15px)'
                }}>
                    <div className="card-header bg-primary text-white rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #007bff, #0056b3)',
                        border: 'none'
                    }}>
                        <h5 className="mb-0 fw-bold">
                            <i className="bi bi-list-ul me-2"></i>Patient List
                        </h5>
                    </div>
                    <div className="card-body">
                        <div className="table-responsive">
                            <Table striped bordered hover className="shadow-sm rounded-3 overflow-hidden">
                                <thead className="table-dark">
                                    <tr>
                                        <th><i className="bi bi-hash me-1"></i>ID</th>
                                        <th><i className="bi bi-person me-1"></i>Name</th>
                                        <th><i className="bi bi-shield me-1"></i>Status</th>
                                        <th><i className="bi bi-toggle-on me-1"></i>Block</th>
                                        <th><i className="bi bi-trash me-1"></i>Delete</th>
                                        <th><i className="bi bi-link me-1"></i>Allocate</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPatients.map(patient => (
                                        <tr key={patient.patientId || patient.PatientID} style={{ transition: 'background-color 0.3s ease' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 123, 255, 0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td className="fw-semibold">{patient.patientId || patient.PatientID}</td>
                                            <td>{patient.name}</td>
                                            <td>
                                                <span className={`badge ${patient.isActive !== false ? 'bg-success' : 'bg-danger'} rounded-pill px-3 py-2`}>
                                                    {patient.isActive !== false ? 'Active' : 'Blocked'}
                                                </span>
                                            </td>
                                            <td>
                                                <Button
                                                    variant={patient.isActive !== false ? "warning" : "success"}
                                                    size="sm"
                                                    className="rounded-pill shadow-sm"
                                                    onClick={() => toggleBlockPatient(patient.patientId || patient.PatientID)}
                                                    style={{ transition: 'transform 0.2s ease' }}
                                                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                                >
                                                    {patient.isActive !== false ? 'Block' : 'Unblock'}
                                                </Button>
                                            </td>
                                            <td>
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    className="rounded-pill shadow-sm"
                                                    onClick={() => deletePatient(patient.patientId || patient.PatientID)}
                                                    style={{ transition: 'transform 0.2s ease' }}
                                                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </Button>
                                            </td>
                                            <td>
                                                <Button
                                                    variant="primary"
                                                    size="sm"
                                                    className="rounded-pill shadow-sm"
                                                    onClick={() => openAllocateModal(patient)}
                                                    style={{ transition: 'transform 0.2s ease' }}
                                                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                                >
                                                    <i className="bi bi-plus-circle"></i>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    </div>
                </div>

                {/* Allocate Modal */}
                <Modal show={showAllocateModal} onHide={closeAllocateModal} centered size="lg">
                    <Modal.Header closeButton className="bg-primary text-white rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #007bff, #0056b3)',
                        border: 'none'
                    }}>
                        <Modal.Title className="fw-bold">
                            <i className="bi bi-link-45deg me-2"></i>Allocate Clinician(s) to {selectedPatient?.name}
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="p-4">
                        <Form>
                            <h6 className="fw-bold text-primary mb-3">
                                <i className="bi bi-person-badge me-2"></i>Select Clinicians:
                            </h6>
                            <div className="row">
                                {clinicians.map(clinician => (
                                    <div key={clinician.clinicianId || clinician.ClinicianID} className="col-md-6 mb-3">
                                        <div className="card h-100 shadow-sm border-0 rounded-3" style={{ background: 'rgba(248, 249, 250, 0.8)' }}>
                                            <div className="card-body d-flex align-items-center">
                                                <Form.Check
                                                    type="checkbox"
                                                    label={
                                                        <div>
                                                            <strong>{clinician.name}</strong>
                                                            <br />
                                                            <small className="text-muted">{clinician.hospitalName}</small>
                                                        </div>
                                                    }
                                                    checked={selectedClinicians.includes(clinician.clinicianId || clinician.ClinicianID)}
                                                    onChange={() => toggleClinician(clinician.clinicianId || clinician.ClinicianID)}
                                                    className="me-3"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer className="bg-light rounded-bottom-4">
                        <Button
                            variant="secondary"
                            className="rounded-pill"
                            onClick={closeAllocateModal}
                        >
                            <i className="bi bi-x-circle me-1"></i>Cancel
                        </Button>
                        <Button
                            variant="primary"
                            className="rounded-pill"
                            onClick={allocateClinicians}
                            style={{ background: 'linear-gradient(135deg, #007bff, #0056b3)', border: 'none' }}
                        >
                            <i className="bi bi-check-circle me-1"></i>Allocate
                        </Button>
                    </Modal.Footer>
                </Modal>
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

export default Manage;
