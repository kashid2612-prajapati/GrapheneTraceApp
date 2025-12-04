// src/pages/ClinicianDashboard.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar.js';
import KPICard from '../components/KPICards.js';
import Heatmap from '../components/Heatmap.js';
import HistoryCard from '../components/HistoryCard.js';
import axios from 'axios';

const ClinicianDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientData, setPatientData] = useState(null);
    const [patientHistory, setPatientHistory] = useState(null);
    const [patientLoading, setPatientLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [userName, setUserName] = useState('');
    const [selectedHistory, setSelectedHistory] = useState(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!userId || !token) {
            setError('User not authenticated. Please log in.');
            setLoading(false);
            return;
        }
        fetchClinicianData();
        fetchUserName();
    }, []);

    const fetchClinicianData = async () => {
        try {
            const response = await axios.get(`http://localhost:5033/api/clinician/dashboard/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(response.data);
            console.log('Clinician data received:', response.data);
            console.log('allocatedPatients in response:', response.data?.allocatedPatients);
            console.log('Number of allocatedPatients:', response.data?.allocatedPatients?.length || 0);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching clinician data:', err);
            setError('Failed to load clinician dashboard data');
            setLoading(false);
        }
    };

    const fetchUserName = async () => {
        try {
            const response = await axios.get(`http://localhost:5033/api/clinician/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUserName(response.data.name || 'Clinician');
        } catch (err) {
            console.error('Error fetching user name:', err);
            setUserName('Clinician');
        }
    };

    const handlePatientClick = async (patient) => {
        setSelectedPatient(patient);
        setActiveTab('dashboard');
        setPatientLoading(true);
        try {
            const [dashboardRes, historyRes] = await Promise.all([
                axios.get(`http://localhost:5033/api/clinician/patient-dashboard/${patient.patientID}`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:5033/api/clinician/patient-history/${patient.patientID}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);
            setPatientData(dashboardRes.data);
            setPatientHistory(historyRes.data);
            console.log('Patient data received:', dashboardRes.data, historyRes.data);
        } catch (err) {
            console.error('Error fetching patient data:', err);
            setError('Failed to load patient data');
        } finally {
            setPatientLoading(false);
        }
    };

    const closeModal = () => {
        setSelectedPatient(null);
        setPatientData(null);
        setPatientHistory(null);
        setPatientLoading(false);
        setSelectedHistory(null);
        setShowHistoryModal(false);
    };

    const openHistoryModal = (historyItem) => {
        setSelectedHistory(historyItem);
        setShowHistoryModal(true);
    };

    const closeHistoryModal = () => {
        setShowHistoryModal(false);
        setSelectedHistory(null);
    };

    const handleDelete = async (historyId) => {
        try {
            await axios.delete(`http://localhost:5033/api/clinician/patient-history/${historyId}`, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });
            setPatientHistory(patientHistory.filter(h => h.historyID !== historyId));
            alert('History deleted successfully!');
        } catch (err) {
            console.error('Error deleting history:', err);
            alert('Failed to delete history.');
        }
    };

    const handleDownload = (historyItem) => {
        const dataStr = JSON.stringify(historyItem, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', `history_${historyItem.historyID}.json`);
        linkElement.click();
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

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center vh-100" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div style={{
                position: 'absolute',
                top: '20%',
                left: '20%',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                animation: 'float 5s ease-in-out infinite'
            }}></div>
            <div style={{
                position: 'absolute',
                bottom: '20%',
                right: '20%',
                width: '100px',
                height: '100px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                animation: 'float 7s ease-in-out infinite reverse'
            }}></div>
            <div className="text-center text-white">
                <div className="spinner-border text-light" role="status" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 fs-5 fw-bold">Loading Clinician Dashboard...</p>
            </div>
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
            `}</style>
        </div>
    );
    if (error) return (
        <div className="d-flex justify-content-center align-items-center vh-100" style={{
            background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
            position: 'relative'
        }}>
            <div className="alert alert-danger text-center shadow-lg rounded-4 p-5" style={{
                maxWidth: '500px',
                background: 'rgba(255, 255, 255, 0.95)',
                border: 'none',
                backdropFilter: 'blur(10px)'
            }}>
                <i className="bi bi-exclamation-triangle-fill fs-1 mb-3 text-danger"></i>
                <h4 className="fw-bold">Oops!</h4>
                <p className="mb-4">{error}</p>
                <button className="btn btn-outline-danger rounded-pill px-4 py-2" onClick={() => window.location.reload()}>
                    <i className="bi bi-arrow-clockwise me-2"></i>Retry
                </button>
            </div>
        </div>
    );

    const patients = data?.allocatedPatients || [];
    const alerts = data?.alerts || [];
    console.log('Alerts received:', alerts);
    console.log('Patients received:', patients);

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
            <Sidebar role="clinician" />
            <main className="flex-grow-1 p-4" style={{ position: 'relative', zIndex: 1 }}>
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

                <h1 className="display-5 fw-bold text-primary mb-5" style={{
                    textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
                    fontFamily: 'Poppins, sans-serif'
                }}>
                    <i className="bi bi-clipboard-data-fill me-3"></i>Clinician Dashboard
                </h1>

                {/* Alerts Section */}
                <div className="card shadow-lg mb-5 border-0 rounded-4" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(15px)'
                }}>
                    <div className="card-header bg-warning text-dark rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #ffc107, #e0a800)',
                        border: 'none',
                        fontFamily: 'Poppins, sans-serif'
                    }}>
                        <h4 className="mb-0 fw-bold">
                            <i className="bi bi-exclamation-triangle-fill me-2"></i>Alerts
                        </h4>
                    </div>
                    <div className="card-body">
                        <ul className="list-group list-group-flush">
                            {alerts.length > 0 ? (
                                alerts.map((alert, index) => (
                                    <li className={`list-group-item border-0 rounded-3 mb-2 shadow-sm ${alert.isCritical ? 'bg-danger bg-opacity-10 border border-danger border-opacity-25' : 'bg-light'
                                        }`} key={index}>
                                        <div className="d-flex align-items-center">
                                            <i className={`bi ${alert.isCritical ? 'bi-exclamation-octagon-fill text-danger' : 'bi-info-circle-fill text-warning'} me-3 fs-4`}></i>
                                            <div>
                                                <div dangerouslySetInnerHTML={{ __html: alert.message }}></div>
                                                <small className="text-muted">{new Date(alert.createdAt).toLocaleString()}</small>
                                            </div>
                                        </div>
                                    </li>
                                ))
                            ) : (
                                <li className="list-group-item text-center text-muted">
                                    <i className="bi bi-check-circle-fill text-success me-2"></i>No alerts at this time.
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Allocated Patients Table */}
                <div className="card shadow-lg border-0 rounded-4" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(15px)'
                }}>
                    <div className="card-header bg-primary text-white rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #007bff, #0056b3)',
                        border: 'none',
                        fontFamily: 'Poppins, sans-serif'
                    }}>
                        <h4 className="mb-0 fw-bold">
                            <i className="bi bi-people-fill me-2"></i>Allocated Patients
                        </h4>
                    </div>
                    <div className="card-body">
                        {patients.length === 0 && (
                            <div className="alert alert-info rounded-3" style={{
                                background: 'rgba(23, 162, 184, 0.1)',
                                border: '1px solid rgba(23, 162, 184, 0.2)'
                            }}>
                                <i className="bi bi-info-circle-fill me-2"></i>
                                <strong>Note:</strong> No patients are currently allocated to you. Allocations must be added by an admin or via the database.
                            </div>
                        )}
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-dark">
                                    <tr>
                                        <th><i className="bi bi-hash me-1"></i>Patient ID</th>
                                        <th><i className="bi bi-person me-1"></i>Name</th>
                                        <th><i className="bi bi-gender-ambiguous me-1"></i>Gender</th>
                                        <th><i className="bi bi-activity me-1"></i>Latest Peak Pressure</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {patients.length > 0 ? (
                                        patients.map(patient => (
                                            <tr key={patient.patientID}
                                                onClick={() => handlePatientClick(patient)}
                                                style={{
                                                    cursor: 'pointer',
                                                    transition: 'background-color 0.3s ease'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 123, 255, 0.1)'}
                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            >
                                                <td className="fw-semibold">{patient.patientID}</td>
                                                <td>{patient.name}</td>
                                                <td>{patient.gender}</td>
                                                <td className="text-danger fw-bold">
                                                    {patient.latestMeasurement ? `${patient.latestMeasurement.peakPressure.toFixed(2)} mmHg` : 'N/A'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center text-muted py-4">
                                                <i className="bi bi-person-dash fs-1 mb-2"></i>
                                                <br />No patients allocated.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Patient Modal */}
                {selectedPatient && (
                    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                        <div className="modal-dialog modal-xl modal-dialog-centered">
                            <div className="modal-content border-0 rounded-4 shadow-lg" style={{
                                background: 'rgba(255, 255, 255, 0.98)',
                                backdropFilter: 'blur(15px)'
                            }}>
                                <div className="modal-header bg-primary text-white rounded-top-4" style={{
                                    background: 'linear-gradient(135deg, #007bff, #0056b3)',
                                    border: 'none'
                                }}>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-person-circle me-2"></i>Patient: {selectedPatient.name}
                                    </h5>
                                    <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
                                </div>
                                <div className="modal-body p-4">
                                    {patientLoading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                            <p className="mt-3 fs-5">Loading patient data...</p>
                                        </div>
                                    ) : (
                                        <>
                                            <ul className="nav nav-pills nav-fill mb-4 rounded-3 p-2" style={{ background: 'rgba(248, 249, 250, 0.8)' }}>
                                                <li className="nav-item">
                                                    <button
                                                        className={`nav-link rounded-3 fw-semibold ${activeTab === 'dashboard' ? 'active bg-primary' : 'text-muted'}`}
                                                        onClick={() => setActiveTab('dashboard')}
                                                        style={{ transition: 'all 0.3s ease' }}
                                                    >
                                                        <i className="bi bi-speedometer2 me-1"></i>Dashboard
                                                    </button>
                                                </li>
                                                <li className="nav-item">
                                                    <button
                                                        className={`nav-link rounded-3 fw-semibold ${activeTab === 'history' ? 'active bg-primary' : 'text-muted'}`}
                                                        onClick={() => setActiveTab('history')}
                                                        style={{ transition: 'all 0.3s ease' }}
                                                    >
                                                        <i className="bi bi-clock-history me-1"></i>History
                                                    </button>
                                                </li>
                                            </ul>
                                            <div className="tab-content">
                                                {activeTab === 'dashboard' && patientData && (
                                                    <div>
                                                        <div className="row g-4 mb-4">
                                                            <div className="col-md-3">
                                                                <KPICard title="Peak Pressure" value={patientData.latestMeasurement?.peakPressure?.toFixed(2) || 0} unit="mmHg" showPressureLevel={true} />
                                                            </div>
                                                            <div className="col-md-3">
                                                                <KPICard title="Contact Area" value={patientData.latestMeasurement?.contactArea?.toFixed(2) || 0} unit="%" showPressureLevel={false} />
                                                            </div>
                                                            <div className="col-md-3">
                                                                <KPICard title="Low Pressure" value={patientData.latestMeasurement?.lowPressure?.toFixed(2) || 0} unit="mmHg" showPressureLevel={false} />
                                                            </div>
                                                            <div className="col-md-3">
                                                                <KPICard title="Average Pressure" value={patientData.latestMeasurement?.avgPressure?.toFixed(2) || 0} unit="mmHg" showPressureLevel={false} />
                                                            </div>
                                                        </div>
                                                        <div className="card shadow-lg border-0 rounded-4" style={{
                                                            background: 'rgba(255, 255, 255, 0.95)',
                                                            backdropFilter: 'blur(10px)'
                                                        }}>
                                                            <div className="card-header bg-success text-white rounded-top-4" style={{
                                                                background: 'linear-gradient(135deg, #28a745, #20c997)',
                                                                border: 'none'
                                                            }}>
                                                                <h5 className="mb-0 fw-bold">
                                                                    <i className="bi bi-graph-up me-2"></i>Live Heatmap
                                                                </h5>
                                                            </div>
                                                            <div className="card-body text-center">
                                                                {patientData.csvData && patientData.csvData.length > 0 && patientData.csvData[0].frames && patientData.csvData[0].frames.length > 0 ? (
                                                                    <Heatmap values={patientData.csvData[0].frames[0].values} size={320} />
                                                                ) : (
                                                                    <div className="alert alert-warning rounded-3">
                                                                        <i className="bi bi-exclamation-triangle-fill me-2"></i>No heatmap data available
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                {activeTab === 'history' && patientHistory && (
                                                    <div>
                                                        <h5 className="fw-bold text-primary mb-4">
                                                            <i className="bi bi-clock-history me-2"></i>Measurement History
                                                        </h5>
                                                        {patientHistory.length > 0 ? (
                                                            <div className="row g-4">
                                                                {patientHistory.map(item => (
                                                                    <div key={item.historyID} className="col-md-6 col-lg-4">
                                                                        <HistoryCard
                                                                            historyItem={item}
                                                                            onClick={() => openHistoryModal(item)}
                                                                            onDelete={handleDelete}
                                                                            onDownload={handleDownload}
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
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* History Modal */}
                {showHistoryModal && selectedHistory && (
                    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                        <div className="modal-dialog modal-lg modal-dialog-centered">
                            <div className="modal-content border-0 rounded-4 shadow-lg" style={{
                                background: 'rgba(255, 255, 255, 0.98)',
                                backdropFilter: 'blur(15px)'
                            }}>
                                <div className="modal-header bg-primary text-white rounded-top-4" style={{
                                    background: 'linear-gradient(135deg, #007bff, #0056b3)',
                                    border: 'none'
                                }}>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-info-circle-fill me-2"></i>{new Date(selectedHistory.snapshotAt).toLocaleString()}
                                    </h5>
                                    <button type="button" className="btn-close btn-close-white" onClick={closeHistoryModal}></button>
                                </div>
                                <div className="modal-body p-4">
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
                                </div>
                            </div>
                        </div>
                    </div>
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

export default ClinicianDashboard;
