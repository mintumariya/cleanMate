import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Eye, Reply } from 'lucide-react';
import './ManageFeedbacks.css';

interface Feedback {
    _id: string;
    name?: string;
    email?: string;
    type: string;
    message: string;
    status: string;
    reply?: string;
    repliedAt?: string;
    createdAt: string;
}

export default function ManageFeedbacks() {
    const { admin, token } = useAuth();
    const navigate = useNavigate();
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
    const [replyMode, setReplyMode] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!admin || admin.adminType !== 'superadmin') {
            navigate('/login');
            return;
        }

        fetchFeedbacks();
    }, [admin, token, navigate]);

    const fetchFeedbacks = async (): Promise<void> => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/feedbacks', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await res.json();
            if (data.success) {
                setFeedbacks(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch feedbacks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReply = async (feedbackId: string, replyText: string): Promise<void> => {
        if (!replyText.trim()) {
            alert('Please enter a reply');
            return;
        }

        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/feedbacks/${feedbackId}/reply`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ reply: replyText }),
                }
            );
            const data = await res.json();
            if (data.success) {
                alert('Reply sent successfully');
                setSelectedFeedback(null);
                setReplyMode(false);
                fetchFeedbacks();
            }
        } catch (error) {
            console.error('Failed to send reply:', error);
            alert('Error sending reply');
        }
    };

    if (!selectedFeedback) {
        return (
            <div className="manage-feedbacks-container">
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
                    <h1 className="text-gradient">Manage Feedbacks</h1>
                </div>

                {loading ? (
                    <p style={{ textAlign: 'center', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                        Loading feedbacks...
                    </p>
                ) : feedbacks.length === 0 ? (
                    <div className="empty-state">
                        <p>No feedbacks yet</p>
                    </div>
                ) : (
                    <div className="feedbacks-list">
                        {feedbacks.map((feedback) => (
                            <div key={feedback._id} className="feedback-card">
                                <div className="feedback-header">
                                    <div>
                                        <h3>{feedback.name || 'Anonymous'}</h3>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                            {feedback.email || 'No email'}
                                        </p>
                                    </div>
                                    <span
                                        style={{
                                            padding: '6px 12px',
                                            backgroundColor:
                                                feedback.type === 'Bug'
                                                    ? '#f44336'
                                                    : feedback.type === 'Feature Request'
                                                    ? '#4CAF50'
                                                    : feedback.type === 'UX Improvement'
                                                    ? '#2196F3'
                                                    : '#FF9800',
                                            color: 'white',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                        }}
                                    >
                                        {feedback.type}
                                    </span>
                                </div>
                                <p style={{ margin: '10px 0', color: 'var(--text-primary)' }}>
                                    {feedback.message}
                                </p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    Status: <strong>{feedback.status}</strong>
                                </p>
                                {feedback.reply && (
                                    <div
                                        style={{
                                            marginTop: '15px',
                                            padding: '12px',
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '6px',
                                            borderLeft: '4px solid green',
                                        }}
                                    >
                                        <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', color: 'green' }}>
                                            Admin Reply:
                                        </p>
                                        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                                            {feedback.reply}
                                        </p>
                                    </div>
                                )}
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: '10px',
                                        marginTop: '15px',
                                    }}
                                >
                                    <button
                                        onClick={() => setSelectedFeedback(feedback)}
                                        className="view-btn"
                                        style={{
                                            flex: 1,
                                            padding: '8px 12px',
                                            backgroundColor: 'var(--primary)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px',
                                        }}
                                    >
                                        <Eye size={16} />
                                        View Full
                                    </button>
                                    {feedback.status !== 'replied' && (
                                        <button
                                            onClick={() => {
                                                setSelectedFeedback(feedback);
                                                setReplyMode(true);
                                            }}
                                            className="reply-btn"
                                            style={{
                                                flex: 1,
                                                padding: '8px 12px',
                                                backgroundColor: 'var(--success)',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '0.9rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                            }}
                                        >
                                            <Reply size={16} />
                                            Reply
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    if (replyMode) {
        return (
            <div className="manage-feedbacks-container">
                <div className="header-section">
                    <button
                        onClick={() => {
                            setSelectedFeedback(null);
                            setReplyMode(false);
                        }}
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
                        Back
                    </button>
                </div>

                <ReplyFeedbackForm
                    feedback={selectedFeedback}
                    onReply={handleReply}
                    onCancel={() => {
                        setSelectedFeedback(null);
                        setReplyMode(false);
                    }}
                />
            </div>
        );
    }

    return (
        <div className="manage-feedbacks-container">
            <div className="header-section">
                <button
                    onClick={() => setSelectedFeedback(null)}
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

            <div className="feedback-details-container">
                <h1 className="text-gradient">Feedback Details</h1>

                <div className="feedback-details">
                    <div className="detail-section">
                        <h2>From</h2>
                        <p>
                            <strong>{selectedFeedback.name || 'Anonymous'}</strong>
                        </p>
                        <p>{selectedFeedback.email || 'No email'}</p>
                    </div>

                    <div className="detail-section">
                        <h2>Type</h2>
                        <span
                            style={{
                                display: 'inline-block',
                                padding: '6px 12px',
                                backgroundColor:
                                    selectedFeedback.type === 'Bug'
                                        ? '#f44336'
                                        : selectedFeedback.type === 'Feature Request'
                                        ? '#4CAF50'
                                        : selectedFeedback.type === 'UX Improvement'
                                        ? '#2196F3'
                                        : '#FF9800',
                                color: 'white',
                                borderRadius: '20px',
                            }}
                        >
                            {selectedFeedback.type}
                        </span>
                    </div>

                    <div className="detail-section">
                        <h2>Feedback Message</h2>
                        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                            {selectedFeedback.message}
                        </p>
                    </div>

                    <div className="detail-section">
                        <h2>Date Submitted</h2>
                        <p>{new Date(selectedFeedback.createdAt).toLocaleString()}</p>
                    </div>

                    {selectedFeedback.reply && (
                        <div className="detail-section" style={{ backgroundColor: '#f0f8f0', padding: '15px', borderRadius: '8px' }}>
                            <h2 style={{ color: 'green' }}>Admin Reply</h2>
                            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                                {selectedFeedback.reply}
                            </p>
                        </div>
                    )}

                    {selectedFeedback.status !== 'replied' && (
                        <button
                            onClick={() => setReplyMode(true)}
                            className="reply-btn"
                            style={{
                                marginTop: '20px',
                                padding: '12px 20px',
                                backgroundColor: 'var(--success)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}
                        >
                            <Reply size={18} />
                            Send Reply
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

interface ReplyFeedbackFormProps {
    feedback: Feedback;
    onReply: (feedbackId: string, reply: string) => Promise<void>;
    onCancel: () => void;
}

function ReplyFeedbackForm({ feedback, onReply, onCancel }: ReplyFeedbackFormProps) {
    const [reply, setReply] = useState('');
    const [sending, setSending] = useState(false);

    const handleSend = async (): Promise<void> => {
        setSending(true);
        await onReply(feedback._id, reply);
        setSending(false);
    };

    return (
        <div className="reply-form-container">
            <h1 className="text-gradient">Reply to Feedback</h1>

            <div className="reply-preview">
                <h2>Original Feedback</h2>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                    {feedback.message}
                </p>
            </div>

            <div className="reply-input-section">
                <label htmlFor="reply-text">Your Reply</label>
                <textarea
                    id="reply-text"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Type your reply here..."
                    rows={8}
                    style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '1rem',
                        fontFamily: 'inherit',
                        resize: 'vertical',
                    }}
                />
            </div>

            <div
                style={{
                    display: 'flex',
                    gap: '15px',
                    marginTop: '20px',
                }}
            >
                <button
                    onClick={handleSend}
                    disabled={sending || !reply.trim()}
                    className="send-btn"
                    style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: 'var(--success)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: sending || !reply.trim() ? 'not-allowed' : 'pointer',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                        opacity: sending || !reply.trim() ? 0.6 : 1,
                    }}
                >
                    {sending ? 'Sending...' : 'Send Reply'}
                </button>
                <button
                    onClick={onCancel}
                    className="cancel-btn"
                    style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: '#ddd',
                        color: 'var(--text-primary)',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                    }}
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}
