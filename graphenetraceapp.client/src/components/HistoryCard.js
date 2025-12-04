// src/components/HistoryCard.js

import React from 'react';
import Heatmap from '../components/Heatmap.js';

const HistoryCard = ({ historyItem, onSave, onDelete, onDownload, onClick }) => {
    const parseFrameData = (frameDataJson) => {
        try {
            const frames = JSON.parse(frameDataJson);
            if (frames && frames.length > 0) {
                const values = frames[0].values || [];
                const peakPressure = frames[0].peakPressure || 0;
                return { values, peakPressure };
            }
        } catch (e) {
            console.error('Error parsing FrameData:', e);
        }
        return { values: [], peakPressure: 0 };
    };

    const parsed = historyItem.measurement ? parseFrameData(historyItem.measurement.frameData) : { values: [], peakPressure: 0 };

    return (
        <div
            className="card h-100 shadow-lg border-0 rounded-4 position-relative overflow-hidden"
            onClick={onClick}
            style={{
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(15px)',
                transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-15px) scale(1.03)';
                e.currentTarget.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.25)';
                e.currentTarget.style.borderColor = 'rgba(0, 123, 255, 0.5)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            }}
        >
            {/* Subtle animated background element */}
            <div style={{
                position: 'absolute',
                top: '-50%',
                left: '-50%',
                width: '200%',
                height: '200%',
                background: 'linear-gradient(45deg, rgba(0, 123, 255, 0.05), rgba(220, 53, 69, 0.05))',
                borderRadius: '50%',
                animation: 'rotate 20s linear infinite',
                zIndex: -1
            }}></div>

            <div className="card-header text-white text-center fw-bold rounded-top-4 position-relative" style={{
                background: 'linear-gradient(135deg, #007bff 0%, #0056b3 50%, #003d82 100%)',
                border: 'none',
                fontFamily: 'Poppins, sans-serif',
                padding: '1rem',
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.1)'
            }}>
                <i className="bi bi-calendar-event-fill me-2 fs-5"></i>
                <div className="d-flex flex-column">
                    <span className="fs-6">{new Date(historyItem.snapshotAt).toLocaleDateString()}</span>
                    <small className="opacity-75">{new Date(historyItem.snapshotAt).toLocaleTimeString()}</small>
                </div>
            </div>

            <div className="card-body d-flex flex-column p-4">
                <div className="mb-4">
                    <small className="text-muted fw-semibold mb-3 d-block text-center" style={{ fontSize: '0.9rem' }}>
                        <i className="bi bi-graph-up me-1 text-primary"></i>Quick Heatmap View
                    </small>
                    <div className="d-flex justify-content-center mb-3">
                        {parsed.values.length > 0 ? (
                            <div className="rounded-3 overflow-hidden shadow-sm" style={{ border: '2px solid rgba(0, 123, 255, 0.2)' }}>
                                <Heatmap values={parsed.values} size={150} />
                            </div>
                        ) : (
                            <div className="d-flex align-items-center justify-content-center rounded-3 shadow-sm" style={{
                                width: '150px',
                                height: '150px',
                                background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)',
                                border: '2px dashed rgba(173, 181, 189, 0.5)',
                                position: 'relative'
                            }}>
                                <i className="bi bi-graph-up fs-1 text-muted"></i>
                                <div style={{
                                    position: 'absolute',
                                    bottom: '10px',
                                    right: '10px',
                                    width: '20px',
                                    height: '20px',
                                    background: 'rgba(108, 117, 125, 0.2)',
                                    borderRadius: '50%',
                                    animation: 'pulse 2s infinite'
                                }}></div>
                            </div>
                        )}
                    </div>
                    <div className="text-center">
                        <div className="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 px-3 py-2 rounded-pill fw-semibold" style={{ fontSize: '0.85rem' }}>
                            <i className="bi bi-thermometer-half me-1"></i>Peak: {parsed.peakPressure.toFixed(2)} mmHg
                        </div>
                    </div>
                </div>

                <div className="mt-auto d-flex gap-2 flex-wrap">
                    <button
                        className="btn btn-danger btn-sm rounded-pill flex-fill shadow-sm position-relative overflow-hidden"
                        onClick={(e) => { e.stopPropagation(); onDelete(historyItem.historyID); }}
                        style={{
                            background: 'linear-gradient(135deg, #dc3545, #c82333)',
                            border: 'none',
                            transition: 'all 0.3s ease',
                            fontWeight: '600'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.05) translateY(-2px)';
                            e.target.style.boxShadow = '0 8px 20px rgba(220, 53, 69, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1) translateY(0)';
                            e.target.style.boxShadow = '0 4px 10px rgba(220, 53, 69, 0.2)';
                        }}
                    >
                        <i className="bi bi-trash-fill me-1"></i>Delete
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            width: '0',
                            height: '0',
                            background: 'rgba(255, 255, 255, 0.3)',
                            borderRadius: '50%',
                            transform: 'translate(-50%, -50%)',
                            transition: 'width 0.6s, height 0.6s'
                        }} onMouseEnter={(e) => {
                            e.target.style.width = '300px';
                            e.target.style.height = '300px';
                        }} onMouseLeave={(e) => {
                            e.target.style.width = '0';
                            e.target.style.height = '0';
                        }}></div>
                    </button>
                    <button
                        className="btn btn-primary btn-sm rounded-pill flex-fill shadow-sm position-relative overflow-hidden"
                        onClick={(e) => { e.stopPropagation(); onDownload(historyItem); }}
                        style={{
                            background: 'linear-gradient(135deg, #007bff, #0056b3)',
                            border: 'none',
                            transition: 'all 0.3s ease',
                            fontWeight: '600'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.05) translateY(-2px)';
                            e.target.style.boxShadow = '0 8px 20px rgba(0, 123, 255, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1) translateY(0)';
                            e.target.style.boxShadow = '0 4px 10px rgba(0, 123, 255, 0.2)';
                        }}
                    >
                        <i className="bi bi-download me-1"></i>Download
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            width: '0',
                            height: '0',
                            background: 'rgba(255, 255, 255, 0.3)',
                            borderRadius: '50%',
                            transform: 'translate(-50%, -50%)',
                            transition: 'width 0.6s, height 0.6s'
                        }} onMouseEnter={(e) => {
                            e.target.style.width = '300px';
                            e.target.style.height = '300px';
                        }} onMouseLeave={(e) => {
                            e.target.style.width = '0';
                            e.target.style.height = '0';
                        }}></div>
                    </button>
                </div>
            </div>

            <style jsx>{`
                @keyframes rotate {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 0.5; }
                    50% { opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default HistoryCard;
