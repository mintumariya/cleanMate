import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import './ReviewComplaints.css';

interface Complaint {
    _id: string;
    complaintSubject: string;
    nameOfComplainer: string;
    emailOfComplainer: string;
    complaintType: string;
    complaintMessage: string;
    severity: string;
    status: string;
    adminRemarks?: string;
    companyId?: { companyName: string };
    createdAt: string;
}

export default function ReviewComplaints() {
    const { admin, token } = useAuth();
    const navigate = useNavigate();
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!admin || admin.adminType !== 'superadmin') {
            navigate('/login');
            return;
        }

        fetchComplaints();
    }, [admin, token, navigate]);

    const fetchComplaints = async (): Promise<void> => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/complaints', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await res.json();
            if (data.success) {
                setComplaints(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchComplaintDetails = async (id: string): Promise<void> => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/complaints/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await res.json();
            if (data.success) {
                setSelectedComplaint(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch complaint details:', error);
        }
    };

    if (!selectedComplaint) {
        return (
            <div className="review-complaints-container">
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
                    <h1 className="text-gradient">Review Complaints</h1>
                </div>

                {loading ? (
                    <p style={{ textAlign: 'center', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                        Loading complaints...
                    </p>
                ) : complaints.length === 0 ? (
                    <div className="empty-state">
                        <AlertCircle size={48} color="var(--text-secondary)" />
                        <p>No complaints yet</p>
                    </div>
                ) : (
                    <div className="complaints-list">
                        {complaints.map((complaint) => (
                            <div
                                key={complaint._id}
                                className="complaint-card"
                                onClick={() => fetchComplaintDetails(complaint._id)}
                            >
                                <div className="complaint-header">
                                    <div>
                                        <h3>{complaint.complaintSubject}</h3>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                            From: {complaint.nameOfComplainer}
                                        </p>
                                    </div>
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px',
                                            alignItems: 'flex-end',
                                        }}
                                    >
                                        <span
                                            style={{
                                                padding: '6px 12px',
                                                backgroundColor:
                                                    complaint.status === 'new'
                                                        ? '#FF9800'
                                                        : complaint.status === 'reviewed'
                                                        ? '#2196F3'
                                                        : complaint.status === 'resolved'
                                                        ? '#4CAF50'
                                                        : '#f44336',
                                                color: 'white',
                                                borderRadius: '20px',
                                                fontSize: '0.85rem',
                                            }}
                                        >
                                            {complaint.status.toUpperCase()}
                                        </span>
                                        <span
                                            style={{
                                                padding: '4px 8px',
                                                backgroundColor:
                                                    complaint.severity === 'high'
                                                        ? '#f44336'
                                                        : complaint.severity === 'medium'
                                                        ? '#FF9800'
                                                        : '#4CAF50',
                                                color: 'white',
                                                borderRadius: '4px',
                                                fontSize: '0.75rem',
                                            }}
                                        >
                                            {complaint.severity.toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                                <p
                                    style={{
                                        margin: '12px 0',
                                        color: 'var(--text-secondary)',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {complaint.complaintMessage}
                                </p>
                                <p
                                    style={{
                                        fontSize: '0.85rem',
                                        color: 'var(--text-secondary)',
                                    }}
                                >
                                    📧 {complaint.emailOfComplainer}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="review-complaints-container">
            <div className="header-section">
                <button
                    onClick={() => setSelectedComplaint(null)}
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

            <div className="complaint-details-container">
                <h1 className="text-gradient">Complaint Details</h1>

                <div className="complaint-info-grid">
                    <div className="info-section">
                        <h2>Complaint Information</h2>
                        <div className="info-item">
                            <label>Subject</label>
                            <p>{selectedComplaint.complaintSubject}</p>
                        </div>
                        <div className="info-item">
                            <label>Type</label>
                            <p>
                                <span
                                    style={{
                                        padding: '4px 8px',
                                        backgroundColor: '#2196F3',
                                        color: 'white',
                                        borderRadius: '4px',
                                        fontSize: '0.85rem',
                                    }}
                                >
                                    {selectedComplaint.complaintType}
                                </span>
                            </p>
                        </div>
                        <div className="info-item">
                            <label>Severity</label>
                            <p>
                                <span
                                    style={{
                                        padding: '4px 8px',
                                        backgroundColor:
                                            selectedComplaint.severity === 'high'
                                                ? '#f44336'
                                                : selectedComplaint.severity === 'medium'
                                                ? '#FF9800'
                                                : '#4CAF50',
                                        color: 'white',
                                        borderRadius: '4px',
                                        fontSize: '0.85rem',
                                    }}
                                >
                                    {selectedComplaint.severity.toUpperCase()}
                                </span>
                            </p>
                        </div>
                        <div className="info-item">
                            <label>Status</label>
                            <p>
                                <span
                                    style={{
                                        padding: '4px 8px',
                                        backgroundColor:
                                            selectedComplaint.status === 'new'
                                                ? '#FF9800'
                                                : selectedComplaint.status === 'reviewed'
                                                ? '#2196F3'
                                                : selectedComplaint.status === 'resolved'
                                                ? '#4CAF50'
                                                : '#f44336',
                                        color: 'white',
                                        borderRadius: '4px',
                                        fontSize: '0.85rem',
                                    }}
                                >
                                    {selectedComplaint.status.toUpperCase()}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="info-section">
                        <h2>Complainant Information</h2>
                        <div className="info-item">
                            <label>Name</label>
                            <p>{selectedComplaint.nameOfComplainer}</p>
                        </div>
                        <div className="info-item">
                            <label>Email</label>
                            <p>{selectedComplaint.emailOfComplainer}</p>
                        </div>
                        <div className="info-item">
                            <label>Against Company</label>
                            <p>
                                {selectedComplaint.companyId?.companyName || 'N/A'}
                            </p>
                        </div>
                        <div className="info-item">
                            <label>Date Submitted</label>
                            <p>{new Date(selectedComplaint.createdAt).toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="message-section">
                    <h2>Complaint Message</h2>
                    <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                        {selectedComplaint.complaintMessage}
                    </p>
                </div>

                {selectedComplaint.adminRemarks && (
                    <div
                        className="remarks-section"
                        style={{
                            backgroundColor: '#f0f8f0',
                            padding: '20px',
                            borderRadius: '8px',
                            borderLeft: '4px solid green',
                        }}
                    >
                        <h2 style={{ color: 'green' }}>Admin Remarks</h2>
                        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                            {selectedComplaint.adminRemarks}
                        </p>
                    </div>
                )}

                <ComplaintReviewForm
                    complaint={selectedComplaint}
                    token={token}
                    onUpdate={() => {
                        fetchComplaints();
                        setSelectedComplaint(null);
                    }}
                />
            </div>
        </div>
    );
}

interface ComplaintReviewFormProps {
    complaint: Complaint;
    token: string | null;
    onUpdate: () => void;
}

function ComplaintReviewForm({ complaint, token, onUpdate }: ComplaintReviewFormProps) {
    const [status, setStatus] = useState(complaint.status);
    const [remarks, setRemarks] = useState(complaint.adminRemarks || '');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();
        if (!remarks.trim()) {
            alert('Please enter remarks');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/complaints/${complaint._id}/review`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ status, remarks }),
                }
            );
            const data = await res.json();
            if (data.success) {
                alert('Complaint reviewed successfully');
                onUpdate();
            }
        } catch (error) {
            console.error('Failed to review complaint:', error);
            alert('Error reviewing complaint');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="review-form">
            <h2>Review This Complaint</h2>

            <div className="form-group">
                <label htmlFor="status">Update Status</label>
                <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '6px',
                        border: '1px solid #ddd',
                        fontSize: '1rem',
                    }}
                >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="remarks">Admin Remarks</label>
                <textarea
                    id="remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter your remarks or action taken..."
                    rows={6}
                    style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '6px',
                        border: '1px solid #ddd',
                        fontSize: '1rem',
                        fontFamily: 'inherit',
                        resize: 'vertical',
                    }}
                />
            </div>

            <button
                type="submit"
                disabled={submitting}
                className="submit-btn"
                style={{
                    padding: '12px 30px',
                    backgroundColor: 'var(--success)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    opacity: submitting ? 0.6 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                }}
            >
                <CheckCircle size={18} />
                {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
        </form>
    );
}
