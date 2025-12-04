import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar.js';
import Heatmap from '../components/Heatmap.js';
import KPICard from '../components/KPICards.js';

const PatientDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentCsvIndex, setCurrentCsvIndex] = useState(0);
    const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [lastRefreshTime, setLastRefreshTime] = useState(new Date());

    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');

    useEffect(() => {
        if (!token || !userId) {
            navigate('/login');
            return;
        }
        fetchDashboardData();
    }, [token, userId, navigate]);

    useEffect(() => {
        if (autoRefresh) {
            const interval = setInterval(async () => {
                await performRefresh();
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [autoRefresh, data, currentCsvIndex]);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get(`http://localhost:5033/api/patient/dashboard/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });
            setData(response.data);
            setLoading(false);
            if (response.data.csvData && response.data.csvData.length > 0) {
                await saveHistory(response.data.csvData);
            }
        } catch (err) {
            if (err.response && err.response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('userId');
                navigate('/login');
            } else {
                setError('Failed to load dashboard data. Please try again.');
            }
            setLoading(false);
        }
    };

    const performRefresh = async () => {
        await fetchDashboardData();
        setLastRefreshTime(new Date());
        setCurrentFrameIndex(prev => {
            const maxFrames = data?.csvData?.[currentCsvIndex]?.frames?.length || 1;
            return (prev + 1) % maxFrames;
        });
    };

    const calculateKPIs = (frames) => {
        if (!frames || frames.length === 0) return { peakPressure: 0, contactArea: 0, lowPressure: 0, avgPressure: 0 };
        const peakPressure = Math.max(...frames.map(f => f.peakPressure));
        const lowPressure = Math.min(...frames.map(f => f.lowPressure));
        const avgPressure = frames.reduce((sum, f) => sum + f.avgPressure, 0) / frames.length;
        const contactArea = frames.reduce((sum, f) => sum + f.contactArea, 0) / frames.length;
        return { peakPressure, contactArea, lowPressure, avgPressure };
    };

    const saveHistory = async (csvData) => {
        try {
            const currentCsv = csvData[currentCsvIndex];
            if (!currentCsv || !currentCsv.frames || currentCsv.frames.length === 0) return;

            const currentFrame = currentCsv.frames[currentFrameIndex];
            const historyData = {
                userId: parseInt(userId),
                data: {
                    csvData: [{
                        fileName: currentCsv.fileName,
                        frames: [currentFrame],
                        totalFrames: currentCsv.totalFrames,
                        totalTime: currentCsv.totalTime,
                        refreshMs: currentCsv.refreshMs
                    }]
                }
            };

            await axios.post('http://localhost:5033/api/patient/history', historyData, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });
        } catch {
            // Silent fail to avoid user spam
        }
    };

    const handleNewMeasure = async () => {
        try {
            if (data && data.csvData && data.csvData.length > 0) {
                await saveHistory(data.csvData);
            }
            await performRefresh();
            alert('New measure saved and data refreshed!');
        } catch {
            alert('Failed to save new measure. Please try again.');
        }
    };

    const currentFrame = data?.csvData?.[currentCsvIndex]?.frames?.[currentFrameIndex];
    const kpis = currentFrame ? {
        peakPressure: currentFrame.peakPressure,
        contactArea: currentFrame.contactArea,
        avgPressure: currentFrame.avgPressure
    } : { peakPressure: 0, contactArea: 0, avgPressure: 0 };

    const getGreeting = (userName) => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return `Good Morning, ${userName}!`;
        if (hour >= 12 && hour < 14) return `Good Noon, ${userName}!`;
        if (hour >= 14 && hour < 18) return `Good Afternoon, ${userName}!`;
        return `Good Evening, ${userName}!`;
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div className="text-center">
                <div className="spinner-border text-light" role="status" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-light mt-3" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Loading dashboard data...</p>
            </div>
        </div>
    );
    if (error) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div className="alert alert-danger text-center shadow-lg rounded-pill p-4" style={{ maxWidth: '500px', background: 'rgba(255, 255, 255, 0.95)', border: 'none' }}>
                <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
            </div>
        </div>
    );

    return (
        <div className="d-flex min-vh-100" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
            <Sidebar role="patient" />
            <main className="flex-grow-1 p-4" style={{ background: 'transparent' }}>
                {/* Greeting Banner */}
                <div className="alert alert-info text-center mb-4 shadow-lg rounded-4 p-4" style={{
                    background: 'linear-gradient(45deg, #007bff, #0056b3)',
                    color: 'white',
                    border: 'none',
                    fontSize: '1.3rem',
                    fontWeight: 'bold',
                    fontFamily: 'Poppins, sans-serif'
                }}>
                    <i className="bi bi-sunrise-fill me-2"></i>{getGreeting(data.patient?.name || 'Patient')}
                </div>

                <h2 className="text-primary fw-bold mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
                    <i className="bi bi-speedometer2 me-2"></i>Patient Dashboard
                </h2>

                {/* Controls */}
                <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-white rounded-4 shadow-sm">
                    <div className="form-check form-switch">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            id="autoRefreshToggle"
                            checked={autoRefresh}
                            onChange={() => setAutoRefresh(!autoRefresh)}
                            style={{ transform: 'scale(1.2)' }}
                        />
                        <label className="form-check-label fw-semibold text-primary" htmlFor="autoRefreshToggle">
                            <i className="bi bi-arrow-repeat me-2"></i>Auto Refresh
                        </label>
                    </div>
                    <button
                        className="btn btn-primary rounded-pill px-4 py-2 shadow-lg"
                        onClick={handleNewMeasure}
                        disabled={autoRefresh}
                        style={{
                            background: 'linear-gradient(45deg, #28a745, #20c997)',
                            border: 'none',
                            transition: 'transform 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                        <i className="bi bi-plus-circle me-2"></i>New Measure
                    </button>
                </div>
                <p className="text-muted mb-4" style={{ fontSize: '0.95rem' }}>
                    <i className="bi bi-clock-history me-2"></i>Last Refresh: {lastRefreshTime?.toLocaleString()}
                </p>

                {data && (
                    <div className="row g-4">
                        {/* Clinician Info Card */}
                        <div className="col-12 col-md-6 col-lg-4">
                            <div className="card h-100 shadow-lg border-0 rounded-4" style={{ background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                                <div className="card-header bg-primary text-white rounded-top-4" style={{ background: 'linear-gradient(45deg, #007bff, #0056b3)' }}>
                                    <h5 className="mb-0"><i className="bi bi-person-badge me-2"></i>Allocated Clinician</h5>
                                </div>
                                <div className="card-body">
                                    <table className="table table-hover mb-0">
                                        <thead className="table-light">
                                            <tr><th>Name</th><th>Contact</th></tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td className="fw-semibold">{data.clinician?.name || "N/A"}</td>
                                                <td>
                                                    {data.clinician?.email ? (
                                                        <a
                                                            href={`https://mail.google.com/mail/u/0/?view=cm&fs=1&to=${data.clinician.email}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{ color: '#007bff', textDecoration: 'none' }}
                                                        >
                                                            {data.clinician.email}
                                                        </a>
                                                    ) : "N/A"}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Alerts Card */}
                        <div className="col-12 col-md-6 col-lg-4">
                            <div className="card h-100 shadow-lg border-0 rounded-4" style={{ background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                                <div className="card-header bg-warning text-dark rounded-top-4" style={{ background: 'linear-gradient(45deg, #ffc107, #fd7e14)' }}>
                                    <h5 className="mb-0"><i className="bi bi-bell-fill me-2"></i>Alerts</h5>
                                </div>
                                <div className="card-body">
                                    <ul className="list-group list-group-flush">
                                        {data.alerts && data.alerts.length > 0 ? data.alerts.map(alert => (
                                            <li className={`list-group-item border-0 rounded-3 mb-2 ${alert.isCritical ? "bg-danger bg-opacity-10 text-danger" : "bg-warning bg-opacity-10 text-warning"}`} key={alert.alertID}>
                                                <div className="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <i className={`bi ${alert.isCritical ? 'bi-exclamation-triangle-fill' : 'bi-info-circle-fill'} me-2`}></i>
                                                        {alert.message}
                                                    </div>
                                                    <small className="text-muted">{new Date(alert.createdAt).toLocaleString()}</small>
                                                </div>
                                            </li>
                                        )) : (
                                            <li className="list-group-item border-0 bg-light rounded-3">
                                                <i className="bi bi-check-circle-fill text-success me-2"></i>No alerts
                                            </li>
                                        )}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* KPIs Card */}
                        <div className="col-12 col-md-6 col-lg-4">
                            <div className="card h-100 shadow-lg border-0 rounded-4" style={{ background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                                <div className="card-header bg-success text-white rounded-top-4" style={{ background: 'linear-gradient(45deg, #28a745, #20c997)' }}>
                                    <h5 className="mb-0"><i className="bi bi-graph-up me-2"></i>Key Performance Indicators</h5>
                                </div>
                                <div className="card-body">
                                    <div className="d-flex flex-wrap gap-3">
                                        <KPICard title="Peak Pressure" value={kpis.peakPressure} unit="mmHg" showPressureLevel={true} />
                                        <KPICard title="Contact Area" value={kpis.contactArea} unit="%" showPressureLevel={false} />
                                        <KPICard title="Average Pressure" value={kpis.avgPressure} unit="mmHg" showPressureLevel={false} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Heatmap Card */}
                        <div className="col-12">
                            <div className="card shadow-lg border-0 rounded-4" style={{ background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                                <div className="card-header bg-info text-white rounded-top-4" style={{ background: 'linear-gradient(45deg, #17a2b8, #138496)' }}>
                                    <h5 className="mb-0"><i className="bi bi-thermometer-half me-2"></i>Live Heatmap</h5>
                                </div>
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-8">
                                            <div className="text-center">
                                                {currentFrame ? <Heatmap values={currentFrame.values} size={320} /> : <p className="text-muted">No heatmap available</p>}
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <h6 className="text-primary fw-bold mb-3"><i className="bi bi-palette me-2"></i>Heatmap Legend</h6>
                                            <p className="text-muted mb-3"><strong>What it shows:</strong> This heatmap visualizes pressure distribution across the sensor grid with a colorful gradient for easy interpretation.</p>
                                            <div className="d-flex flex-column gap-2">
                                                <div className="d-flex align-items-center">
                                                    <span style={{ color: '#0000FF', fontSize: '1.5rem', marginRight: '10px' }}>■</span>
                                                    <span>0 mmHg (Very Low)</span>
                                                </div>
                                                <div className="d-flex align-items-center">
                                                    <span style={{ color: '#00ff00', fontSize: '1.5rem', marginRight: '10px' }}>■</span>
                                                    <span>1-250 mmHg (Low)</span>
                                                </div>
                                                <div className="d-flex align-items-center">
                                                    <span style={{ color: '#ffa500', fontSize: '1.5rem', marginRight: '10px' }}>■</span>
                                                    <span>251-420 mmHg (Medium)</span>
                                                </div>
                                                <div className="d-flex align-items-center">
                                                    <span style={{ color: '#dc3545', fontSize: '1.5rem', marginRight: '10px' }}>■</span>
                                                    <span>420+ mmHg (High)</span>
                                                </div>
                                            </div>
                                            <p className="text-muted mt-3" style={{ fontStyle: 'italic' }}>
                                                <i className="bi bi-lightbulb me-2"></i>Space utilized for real-time pressure monitoring.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default PatientDashboard;
