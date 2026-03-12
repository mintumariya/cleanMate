import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Check, X, AlertCircle } from 'lucide-react';
import './VerifyAgents.css';

interface AgentApplication {
    _id: string;
    companyName: string;
    location: string;
    officialEmail: string;
    phone: string;
    registrationNumber: string;
    registrationDetails?: string;
    branches?: string[];
    documents?: Array<{ documentName: string; uploadedAt: string }>;
    status: string;
    createdAt: string;
}

export default function VerifyAgents() {
    const { admin, token } = useAuth();
    const navigate = useNavigate();
    const [applications, setApplications] = useState<AgentApplication[]>([]);
    const [selectedApp, setSelectedApp] = useState<AgentApplication | null>(null);
    const [loading, setLoading] = useState(true);
    const [status] = useState('pending');

    useEffect(() => {
        if (!admin || admin.adminType !== 'superadmin') {
            navigate('/login');
            return;
        }

        fetchApplications();
    }, [admin, token, status, navigate]);

    const fetchApplications = async (): Promise<void> => {
        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/agent-applications?status=${status}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            const data = await res.json();
            if (data.success) {
                setApplications(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch applications:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchApplicationDetails = async (id: string): Promise<void> => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/agent-applications/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await res.json();
            if (data.success) {
                setSelectedApp(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch application details:', error);
        }
    };

    const handleApprove = async (): Promise<void> => {
        if (!selectedApp) return;

        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/agent-applications/${selectedApp._id}/approve`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            const data = await res.json();
            if (data.success) {
                alert(`Application approved! Admin credentials sent to ${selectedApp.officialEmail}`);
                setSelectedApp(null);
                fetchApplications();
            }
        } catch (error) {
            console.error('Failed to approve application:', error);
            alert('Error approving application');
        }
    };

    const handleReject = async (): Promise<void> => {
        if (!selectedApp) return;

        const reason = prompt('Enter rejection reason:');
        if (!reason) return;

        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/agent-applications/${selectedApp._id}/reject`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ reason }),
                }
            );
            const data = await res.json();
            if (data.success) {
                alert('Application rejected');
                setSelectedApp(null);
                fetchApplications();
            }
        } catch (error) {
            console.error('Failed to reject application:', error);
            alert('Error rejecting application');
        }
    };

    if (!selectedApp) {
        return (
            <div className="verify-agents-container">
                <div className="header-section">
                    <button
                        onClick={() => navigate('/admin/dashboard')}
                        className="back-btn"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 15px',
                            backgroundColor: 'transparent',
                            border: '1px solid var(--primary)',
                            color: 'var(--primary)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                        }}
                    >
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </button>
                    <h1 className="text-gradient">Verify Agent Applications</h1>
                </div>

                {loading ? (
                    <p style={{ textAlign: 'center', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                        Loading applications...
                    </p>
                ) : applications.length === 0 ? (
                    <div className="empty-state">
                        <AlertCircle size={48} color="var(--text-secondary)" />
                        <p>No {status} applications found</p>
                    </div>
                ) : (
                    <div className="applications-list">
                        {applications.map((app) => (
                            <div
                                key={app._id}
                                className="app-card"
                                onClick={() => fetchApplicationDetails(app._id)}
                                style={{
                                    cursor: 'pointer',
                                    padding: '20px',
                                    backgroundColor: 'white',
                                    borderRadius: '10px',
                                    marginBottom: '15px',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                    transition: 'all 0.3s',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.2rem' }}>{app.companyName}</h3>
                                        <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>
                                            📍 {app.location}
                                        </p>
                                        <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>
                                            📧 {app.officialEmail}
                                        </p>
                                    </div>
                                    <span
                                        style={{
                                            padding: '6px 12px',
                                            backgroundColor:
                                                app.status === 'pending'
                                                    ? 'var(--warning)'
                                                    : app.status === 'approved'
                                                    ? 'var(--success)'
                                                    : 'var(--error)',
                                            color: 'white',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        {app.status.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="verify-agents-container">
            <div className="header-section">
                <button
                    onClick={() => setSelectedApp(null)}
                    className="back-btn"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 15px',
                        backgroundColor: 'transparent',
                        border: '1px solid var(--primary)',
                        color: 'var(--primary)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                    }}
                >
                    <ArrowLeft size={18} />
                    Back to List
                </button>
            </div>

            <div className="app-details-container">
                <h1 className="text-gradient">Application Details</h1>

                <div className="details-section">
                    <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Company Information</h2>
                    <div className="details-grid">
                        <div className="detail-item">
                            <label>Company Name</label>
                            <p>{selectedApp.companyName}</p>
                        </div>
                        <div className="detail-item">
                            <label>Location</label>
                            <p>{selectedApp.location}</p>
                        </div>
                        <div className="detail-item">
                            <label>Branches</label>
                            <p>{selectedApp.branches?.join(', ') || 'N/A'}</p>
                        </div>
                        <div className="detail-item">
                            <label>Phone</label>
                            <p>{selectedApp.phone || 'N/A'}</p>
                        </div>
                        <div className="detail-item">
                            <label>Official Email</label>
                            <p>{selectedApp.officialEmail}</p>
                        </div>
                        <div className="detail-item">
                            <label>Registration Number</label>
                            <p>{selectedApp.registrationNumber}</p>
                        </div>
                        <div className="detail-item">
                            <label>Registration Details</label>
                            <p>{selectedApp.registrationDetails}</p>
                        </div>
                    </div>
                </div>

                <div className="details-section">
                    <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Uploaded Documents</h2>
                    <div className="documents-list">
                        {selectedApp.documents && selectedApp.documents.length > 0 ? (
                            selectedApp.documents.map((doc, idx) => (
                                <div key={idx} className="document-item">
                                    <div style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                                        📄 {doc.documentName}
                                    </div>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: 'var(--text-secondary)' }}>No documents uploaded</p>
                        )}
                    </div>
                </div>

                <div className="action-buttons" style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                    <button
                        onClick={handleApprove}
                        className="approve-btn"
                        style={{
                            flex: 1,
                            padding: '12px',
                            backgroundColor: 'var(--success)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                        }}
                    >
                        <Check size={20} />
                        Approve Application
                    </button>
                    <button
                        onClick={handleReject}
                        className="reject-btn"
                        style={{
                            flex: 1,
                            padding: '12px',
                            backgroundColor: 'var(--error)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                        }}
                    >
                        <X size={20} />
                        Reject Application
                    </button>
                </div>
            </div>
        </div>
    );
}
