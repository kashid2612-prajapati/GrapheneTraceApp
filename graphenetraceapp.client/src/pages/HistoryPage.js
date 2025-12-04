// src/pages/HistoryPage.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar.js';
import KPICard from '../components/KPICards.js';
import Heatmap from '../components/Heatmap.js';
import HistoryCard from '../components/HistoryCard.js';

const HistoryPage = () => {
    const [history, setHistory] = useState([]);
    const [filteredHistory, setFilteredHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedHistory, setSelectedHistory] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const [selectedDate, setSelectedDate] = useState('');
    const [timeRange, setTimeRange] = useState('all');
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');

    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');

    useEffect(() => {
        if (!token || !userId || isTokenExpired(token)) {
            localStorage.removeItem('token');
            localStorage.removeItem('userId');
            navigate('/login');
            return;
        }
        fetchHistory();
    }, [token, userId, navigate]);

    useEffect(() => {
        applyFilters();
    }, [history, selectedDate, timeRange, customStart, customEnd]);

    const fetchHistory = async () => {
        try {
            const response = await axios.get(`http://localhost:5033/api/patient/history/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });
            setHistory(response.data);
            setLoading(false);
        } catch (err) {
            if (err.response && err.response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('userId');
                navigate('/login');
            } else {
                setError('Failed to load history. Please try again.');
            }
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...history];

        if (selectedDate) {
            const filterDate = new Date(selectedDate).toDateString();
            filtered = filtered.filter(h => new Date(h.snapshotAt).toDateString() === filterDate);
        }

        const now = new Date();
        if (timeRange === '6hours') {
            const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000);
            filtered = filtered.filter(h => new Date(h.snapshotAt) >= sixHoursAgo);
        } else if (timeRange === '24hours') {
            const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            filtered = filtered.filter(h => new Date(h.snapshotAt) >= twentyFourHoursAgo);
        } else if (timeRange === '7days') {
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filtered = filtered.filter(h => new Date(h.snapshotAt) >= sevenDaysAgo);
        } else if (timeRange === 'custom' && customStart && customEnd) {
            const start = new Date(customStart);
            const end = new Date(customEnd);
            filtered = filtered.filter(h => {
                const historyDate = new Date(h.snapshotAt);
                return historyDate >= start && historyDate <= end;
            });
        }

        setFilteredHistory(filtered);
    };

    const resetFilters = () => {
        setSelectedDate('');
        setTimeRange('all');
        setCustomStart('');
        setCustomEnd('');
    };

    const handleDelete = async (historyId) => {
        try {
            await axios.delete(`http://localhost:5033/api/patient/history/${historyId}`, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });
            setHistory(history.filter(h => h.historyID !== historyId));
        } catch (err) {
            if (err.response && err.response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('userId');
                navigate('/login');
            } else {
                alert('Failed to delete history.');
            }
        }
    };

    const handleSave = async (historyItem) => {
        try {
            await axios.post('http://localhost:5033/api/patient/history', {
                userId: parseInt(userId),
                data: historyItem
            }, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });
            alert('History saved successfully!');
        } catch (err) {
            if (err.response && err.response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('userId');
                navigate('/login');
            } else {
                alert('Failed to save history.');
            }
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

    const openModal = (historyItem) => {
        setSelectedHistory(historyItem);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedHistory(null);
    };

    const parseFrameData = (frameDataJson) => {
        try {
            const frames = JSON.parse(frameDataJson);
            if (frames && frames.length > 0) {
                const peakPressure = frames[0].peakPressure || 0;
                const contactArea = frames[0].contactArea || 0;
                const avgPressure = frames[0].avgPressure || 0;
                const values = frames[0].values || [];
                return { peakPressure, contactArea, avgPressure, values };
            }
        } catch (e) {
            console.error('HistoryPage: Error parsing FrameData:', e);
        }
        return { peakPressure: 0, contactArea: 0, avgPressure: 0, values: [] };
    };

    const isTokenExpired = (token) => {
        if (!token) return true;
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const currentTime = Date.now() / 1000;
            return payload.exp < currentTime;
        } catch (e) {
            return true;
        }
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center vh-100" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated background elements */}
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
                <p className="mt-3 fs-5 fw-bold">Loading history...</p>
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

    return (
        <div className="d-flex" style={{
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c9e6ff 100%)',
            position: 'relative'
        }}>
            {/* Subtle background animation */}
            <div style={{
                position: 'absolute',
                top: '10%',
                right: '10%',
                width: '200px',
                height: '200px',
                background: 'rgba(102, 126, 234, 0.1)',
                borderRadius: '50%',
                animation: 'float 8s ease-in-out infinite'
            }}></div>
            <Sidebar role="patient" />
            <main className="flex-grow-1 p-4" style={{ position: 'relative', zIndex: 1 }}>
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold text-primary" style={{
                        textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
                        fontFamily: 'Poppins, sans-serif'
                    }}>
                        <i className="bi bi-clock-history me-3"></i>Measurement History
                    </h1>
                    <p className="lead text-muted">Explore your past pressure readings with advanced filters.</p>
                </div>

                {/* Summary Stats */}
                <div className="row g-4 mb-5">
                    <div className="col-md-3">
                        <div className="card h-100 shadow-lg text-center border-0 rounded-4" style={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(10px)',
                            transition: 'transform 0.3s ease'
                        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div className="card-body">
                                <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                                    <i className="bi bi-graph-up fs-2 text-primary"></i>
                                </div>
                                <h5 className="card-title fw-bold">Total Records</h5>
                                <p className="card-text fs-3 fw-bold text-primary">{filteredHistory.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card h-100 shadow-lg text-center border-0 rounded-4" style={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(10px)',
                            transition: 'transform 0.3s ease'
                        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div className="card-body">
                                <div className="bg-danger bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                                    <i className="bi bi-thermometer-half fs-2 text-danger"></i>
                                </div>
                                <h5 className="card-title fw-bold">Avg Peak Pressure</h5>
                                <p className="card-text fs-3 fw-bold text-danger">
                                    {filteredHistory.length > 0 ? (filteredHistory.reduce((sum, h) => sum + (h.measurement?.peakPressure || 0), 0) / filteredHistory.length).toFixed(2) : 0} mmHg
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card h-100 shadow-lg text-center border-0 rounded-4" style={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(10px)',
                            transition: 'transform 0.3s ease'
                        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div className="card-body">
                                <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                                    <i className="bi bi-calendar-event fs-2 text-success"></i>
                                </div>
                                <h5 className="card-title fw-bold">Latest Entry</h5>
                                <p className="card-text fs-6 fw-bold text-success">
                                    {filteredHistory.length > 0 ? new Date(filteredHistory[0].snapshotAt).toLocaleDateString() : 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card h-100 shadow-lg text-center border-0 rounded-4" style={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(10px)',
                            transition: 'transform 0.3s ease'
                        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div className="card-body">
                                <div className="bg-warning bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                                    <i className="bi bi-bell fs-2 text-warning"></i>
                                </div>
                                <h5 className="card-title fw-bold">Alerts</h5>
                                <p className="card-text fs-3 fw-bold text-warning">
                                    {filteredHistory.filter(h => h.measurement?.peakPressure > 400).length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="card shadow-lg p-4 mb-5 border-0 rounded-4" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)'
                }}>
                    <h5 className="fw-bold text-primary mb-4">
                        <i className="bi bi-funnel-fill me-2"></i>Advanced Filters
                    </h5>
                    <div className="row g-4">
                        <div className="col-md-3">
                            <label className="form-label fw-semibold text-primary">
                                <i className="bi bi-calendar me-2"></i>Specific Date
                            </label>
                            <input
                                type="date"
                                className="form-control rounded-pill border-0 shadow-sm"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.8)',
                                    transition: 'box-shadow 0.3s ease'
                                }}
                                onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                onBlur={(e) => e.target.style.boxShadow = 'none'}
                            />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-semibold text-primary">
                                <i className="bi bi-clock me-2"></i>Time Range
                            </label>
                            <select
                                className="form-select rounded-pill border-0 shadow-sm"
                                value={timeRange}
                                onChange={(e) => setTimeRange(e.target.value)}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.8)',
                                    transition: 'box-shadow 0.3s ease'
                                }}
                                onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                onBlur={(e) => e.target.style.boxShadow = 'none'}
                            >
                                <option value="all">All</option>
                                <option value="6hours">Last 6 Hours</option>
                                <option value="24hours">Last 24 Hours</option>
                                <option value="7days">Last 7 Days</option>
                                <option value="custom">Custom Range</option>
                            </select>
                        </div>
                        {timeRange === 'custom' && (
                            <>
                                <div className="col-md-3">
                                    <label className="form-label fw-semibold text-primary">
                                        <i className="bi bi-calendar-event me-2"></i>Start Date/Time
                                    </label>
                                    <input
                                        type="datetime-local"
                                        className="form-control rounded-pill border-0 shadow-sm"
                                        value={customStart}
                                        onChange={(e) => setCustomStart(e.target.value)}
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    />
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label fw-semibold text-primary">
                                        <i className="bi bi-calendar-check me-2"></i>End Date/Time
                                    </label>
                                    <input
                                        type="datetime-local"
                                        className="form-control rounded-pill border-0 shadow-sm"
                                        value={customEnd}
                                        onChange={(e) => setCustomEnd(e.target.value)}
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.8)',
                                            transition: 'box-shadow 0.3s ease'
                                        }}
                                        onFocus={(e) => e.target.style.boxShadow = '0 0 0 0.2rem rgba(0, 123, 255, 0.25)'}
                                        onBlur={(e) => e.target.style.boxShadow = 'none'}
                                    />
                                </div>
                            </>
                        )}
                        <div className="col-md-3 d-flex align-items-end">
                            <button
                                className="btn btn-secondary rounded-pill px-4 py-2 shadow-sm"
                                onClick={resetFilters}
                                style={{
                                    background: 'linear-gradient(45deg, #6c757d, #495057)',
                                    border: 'none',
                                    transition: 'transform 0.2s ease'
                                }}
                                onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                            >
                                <i className="bi bi-arrow-counterclockwise me-2"></i>Reset Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* History Cards */}
                <div className="row g-4">
                    {filteredHistory.map(h => (
                        <div key={h.historyID} className="col-md-6 col-lg-4">
                            <HistoryCard
                                historyItem={h}
                                onSave={handleSave}
                                onDelete={handleDelete}
                                onDownload={handleDownload}
                                onClick={() => openModal(h)}
                            />
                        </div>
                    ))}
                </div>

                {/* Modal */}
                {showModal && selectedHistory && (
                    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                        <div className="modal-dialog modal-lg modal-dialog-centered">
                            <div className="modal-content border-0 rounded-4 shadow-lg" style={{
                                background: 'rgba(255, 255, 255, 0.98)',
                                backdropFilter: 'blur(10px)'
                            }}>
                                <div className="modal-header bg-primary text-white rounded-top-4" style={{
                                    background: 'linear-gradient(45deg, #007bff, #0056b3)',
                                    border: 'none'
                                }}>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-info-circle-fill me-2"></i>{new Date(selectedHistory.snapshotAt).toLocaleString()}
                                    </h5>
                                    <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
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
                                                    <KPICard title="Avg Pressure" value={selectedHistory.measurement.avgPressure?.toFixed(2) || '0.00'} unit="mmHg" showPressureLevel={false} />
                                                </div>
                                            </div>
                                            {parseFrameData(selectedHistory.measurement.frameData).values.length > 0 ? (
                                                <div className="text-center">
                                                    <Heatmap values={parseFrameData(selectedHistory.measurement.frameData).values} size={320} />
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

export default HistoryPage;