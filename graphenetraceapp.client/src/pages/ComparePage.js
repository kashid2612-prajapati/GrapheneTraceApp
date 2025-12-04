// src/pages/ComparePage.js

import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar.js';
import Heatmap from '../components/Heatmap.js';
import jsPDF from 'jspdf';
import axios from 'axios';

const ClinicianComparePage = () => {
    const [allocatedPatients, setAllocatedPatients] = useState([]);
    const [selectedPatientId, setSelectedPatientId] = useState('');
    const [snapshots, setSnapshots] = useState([]);
    const [firstSnapshotId, setFirstSnapshotId] = useState('');
    const [secondSnapshotId, setSecondSnapshotId] = useState('');
    const [comparisonResult, setComparisonResult] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');

    useEffect(() => {
        fetchAllocatedPatients();
    }, []);

    useEffect(() => {
        if (selectedPatientId) {
            fetchSnapshots();
        } else {
            setSnapshots([]);
            setFirstSnapshotId('');
            setSecondSnapshotId('');
            setComparisonResult(null);
        }
    }, [selectedPatientId]);

    const fetchAllocatedPatients = async () => {
        try {
            const response = await axios.get(`http://localhost:5033/api/clinician/allocated-patients/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setAllocatedPatients(response.data);
        } catch (err) {
            setError('Failed to load allocated patients');
        }
    };

    const fetchSnapshots = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:5033/api/clinician/patient-history/${selectedPatientId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setSnapshots(response.data);
            setError('');
        } catch (err) {
            setError('Failed to load snapshots');
        } finally {
            setLoading(false);
        }
    };

    const handleCompare = () => {
        if (!firstSnapshotId || !secondSnapshotId) {
            alert('Please select both snapshots to compare.');
            return;
        }
        if (firstSnapshotId === secondSnapshotId) {
            alert('Please select two different snapshots.');
            return;
        }

        const snap1 = snapshots.find(s => s.historyID == firstSnapshotId);
        const snap2 = snapshots.find(s => s.historyID == secondSnapshotId);

        if (!snap1 || !snap2) return;

        const measurement1 = snap1.measurement;
        const measurement2 = snap2.measurement;

        const difference = {
            peakPressure: measurement2.peakPressure - measurement1.peakPressure,
            contactArea: measurement2.contactArea - measurement1.contactArea,
            lowPressure: measurement2.lowPressure - measurement1.lowPressure,
            avgPressure: measurement2.avgPressure - measurement1.avgPressure,
        };

        setComparisonResult({ snap1, snap2, difference });
    };

    const downloadPDF = () => {
        if (!comparisonResult) return;

        const { snap1, snap2, difference } = comparisonResult;
        const patientName = allocatedPatients.find(p => p.patientID == selectedPatientId)?.name || 'Patient';
        const currentDate = new Date().toISOString().slice(0, 10);

        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text(`${patientName}`, 14, 22);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.text(`Comparison Report - ${currentDate}`, 14, 32);
        doc.text(`Comparing snapshots:`, 14, 42);
        doc.text(`- ${new Date(snap1.snapshotAt).toLocaleString()}`, 14, 50);
        doc.text(`- ${new Date(snap2.snapshotAt).toLocaleString()}`, 14, 58);

        const startY = 70;
        doc.setFontSize(12);
        doc.text('KPI', 14, startY);
        doc.text('Snapshot 1', 70, startY);
        doc.text('Snapshot 2', 120, startY);
        doc.text('Difference', 170, startY);

        const kpis = ['peakPressure', 'contactArea', 'lowPressure', 'avgPressure'];
        const labels = {
            peakPressure: 'Peak Pressure (mmHg)',
            contactArea: 'Contact Area (%)',
            lowPressure: 'Low Pressure (mmHg)',
            avgPressure: 'Average Pressure (mmHg)',
        };

        kpis.forEach((key, i) => {
            const y = startY + 10 + i * 10;
            doc.text(labels[key], 14, y);
            doc.text(String(snap1.measurement[key]), 70, y);
            doc.text(String(snap2.measurement[key]), 120, y);
            const diffStr = difference[key] > 0 ? `+${difference[key]}` : String(difference[key]);
            doc.text(diffStr, 170, y);
        });

        // Add heatmap descriptions (placeholders; enhance with images if needed)
        doc.text('Heatmap 1: [Placeholder - Add image here]', 14, startY + 60);
        doc.text('Heatmap 2: [Placeholder - Add image here]', 14, startY + 70);

        const filename = `${patientName}_${currentDate}.pdf`;
        doc.save(filename);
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
            <Sidebar role="clinician" />
            <main className="flex-grow-1 p-5" style={{ position: 'relative', zIndex: 1 }}>
                <div className="text-center mb-5">
                    <h1 className="display-5 fw-bold text-primary" style={{
                        textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
                        fontFamily: 'Poppins, sans-serif'
                    }}>
                        <i className="bi bi-bar-chart-line-fill me-3"></i>Compare Patient Data
                    </h1>
                    <p className="lead text-muted">Analyze and compare historical snapshots for insights.</p>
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

                {/* Patient Selection */}
                <div className="card shadow-lg mb-5 border-0 rounded-4" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(15px)'
                }}>
                    <div className="card-header bg-primary text-white rounded-top-4" style={{
                        background: 'linear-gradient(135deg, #007bff, #0056b3)',
                        border: 'none'
                    }}>
                        <h5 className="mb-0 fw-bold">
                            <i className="bi bi-person-circle me-2"></i>Select Patient
                        </h5>
                    </div>
                    <div className="card-body p-4">
                        <div className="mb-3">
                            <label htmlFor="patient-select" className="form-label fw-semibold text-primary mb-2">
                                <i className="bi bi-person me-2"></i>Choose Patient
                            </label>
                            <select
                                id="patient-select"
                                className="form-select form-select-lg rounded-pill border-0 shadow-sm"
                                value={selectedPatientId}
                                onChange={(e) => setSelectedPatientId(e.target.value)}
                                disabled={loading}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.8)',
                                    transition: 'box-shadow 0.3s ease'
                                }}
                                onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                onBlur={(e) => e.target.style.boxShadow = 'none'}
                            >
                                <option value="">-- Select Patient --</option>
                                {allocatedPatients.map(patient => (
                                    <option key={patient.patientID} value={patient.patientID}>{patient.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {loading && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3 fs-5">Loading snapshots...</p>
                    </div>
                )}

                {snapshots.length > 0 && (
                    <div className="card shadow-lg mb-5 border-0 rounded-4" style={{
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(15px)'
                    }}>
                        <div className="card-header bg-info text-white rounded-top-4" style={{
                            background: 'linear-gradient(135deg, #17a2b8, #138496)',
                            border: 'none'
                        }}>
                            <h5 className="mb-0 fw-bold">
                                <i className="bi bi-calendar-event me-2"></i>Select Snapshots to Compare
                            </h5>
                        </div>
                        <div className="card-body p-4">
                            <div className="row g-4 mb-4">
                                <div className="col-md-6">
                                    <label htmlFor="first-snapshot" className="form-label fw-semibold text-primary mb-2">
                                        <i className="bi bi-calendar me-2"></i>First Snapshot
                                    </label>
                                    <select
                                        id="first-snapshot"
                                        className="form-select form-select-lg rounded-pill border-0 shadow-sm"
                                        value={firstSnapshotId}
                                        onChange={(e) => setFirstSnapshotId(e.target.value)}
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    >
                                        <option value="">-- Select First Snapshot --</option>
                                        {snapshots.map(s => (
                                            <option key={s.historyID} value={s.historyID}>{new Date(s.snapshotAt).toLocaleString()}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="second-snapshot" className="form-label fw-semibold text-primary mb-2">
                                        <i className="bi bi-calendar-check me-2"></i>Second Snapshot
                                    </label>
                                    <select
                                        id="second-snapshot"
                                        className="form-select form-select-lg rounded-pill border-0 shadow-sm"
                                        value={secondSnapshotId}
                                        onChange={(e) => setSecondSnapshotId(e.target.value)}
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    >
                                        <option value="">-- Select Second Snapshot --</option>
                                        {snapshots.map(s => (
                                            <option key={s.historyID} value={s.historyID}>{new Date(s.snapshotAt).toLocaleString()}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="d-grid">
                                <button
                                    className="btn btn-primary btn-lg rounded-pill shadow-lg fw-semibold"
                                    onClick={handleCompare}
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
                                    <i className="bi bi-bar-chart-line me-2"></i>Compare Snapshots
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {comparisonResult && (
                    <div className="card shadow-lg border-0 rounded-4" style={{
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(15px)'
                    }}>
                        <div className="card-header bg-success text-white rounded-top-4" style={{
                            background: 'linear-gradient(135deg, #28a745, #20c997)',
                            border: 'none'
                        }}>
                            <h5 className="mb-0 fw-bold">
                                <i className="bi bi-graph-up me-2"></i>Comparison Results
                            </h5>
                        </div>
                        <div className="card-body p-4">
                            <div className="table-responsive mb-4">
                                <table className="table table-hover text-center shadow-sm rounded-3 overflow-hidden">
                                    <thead className="table-dark">
                                        <tr>
                                            <th><i className="bi bi-bar-chart me-1"></i>KPI</th>
                                            <th><i className="bi bi-calendar-event me-1"></i>{new Date(comparisonResult.snap1.snapshotAt).toLocaleString()}</th>
                                            <th><i className="bi bi-calendar-check me-1"></i>{new Date(comparisonResult.snap2.snapshotAt).toLocaleString()}</th>
                                            <th><i className="bi bi-arrow-left-right me-1"></i>Difference</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {['peakPressure', 'contactArea', 'lowPressure', 'avgPressure'].map(kpi => (
                                            <tr key={kpi} style={{ transition: 'background-color 0.3s ease' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 123, 255, 0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                <td className="fw-semibold">{kpi.charAt(0).toUpperCase() + kpi.slice(1).replace(/([A-Z])/g, ' $1')}</td>
                                                <td>{comparisonResult.snap1.measurement[kpi]}</td>
                                                <td>{comparisonResult.snap2.measurement[kpi]}</td>
                                                <td className={comparisonResult.difference[kpi] > 0 ? 'text-success fw-bold' : comparisonResult.difference[kpi] < 0 ? 'text-danger fw-bold' : 'text-muted'}>
                                                    {comparisonResult.difference[kpi] > 0 ? '+' : ''}{comparisonResult.difference[kpi]}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="row g-4 mb-4">
                                <div className="col-md-6">
                                    <div className="card h-100 shadow-sm border-0 rounded-4" style={{ background: 'rgba(248, 249, 250, 0.8)' }}>
                                        <div className="card-header bg-primary text-white rounded-top-4">
                                            <h6 className="mb-0 fw-bold">
                                                <i className="bi bi-graph-up me-2"></i>Heatmap 1
                                            </h6>
                                        </div>
                                        <div className="card-body text-center">
                                            {comparisonResult.snap1.measurement.heatmapData ? (
                                                <Heatmap values={JSON.parse(comparisonResult.snap1.measurement.heatmapData)} size={320} />
                                            ) : (
                                                <div className="alert alert-warning rounded-3">
                                                    <i className="bi bi-exclamation-triangle-fill me-2"></i>No heatmap data
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="card h-100 shadow-sm border-0 rounded-4" style={{ background: 'rgba(248, 249, 250, 0.8)' }}>
                                        <div className="card-header bg-primary text-white rounded-top-4">
                                            <h6 className="mb-0 fw-bold">
                                                <i className="bi bi-graph-up me-2"></i>Heatmap 2
                                            </h6>
                                        </div>
                                        <div className="card-body text-center">
                                            {comparisonResult.snap2.measurement.heatmapData ? (
                                                <Heatmap values={JSON.parse(comparisonResult.snap2.measurement.heatmapData)} size={320} />
                                            ) : (
                                                <div className="alert alert-warning rounded-3">
                                                    <i className="bi bi-exclamation-triangle-fill me-2"></i>No heatmap data
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="d-grid">
                                <button
                                    className="btn btn-success btn-lg rounded-pill shadow-lg fw-semibold"
                                    onClick={downloadPDF}
                                    style={{
                                        background: 'linear-gradient(135deg, #28a745, #20c997)',
                                        border: 'none',
                                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                        fontSize: '1.1rem',
                                        padding: '0.75rem 2rem'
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
                                    <i className="bi bi-download me-2"></i>Download as PDF
                                </button>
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

export default ClinicianComparePage;
