import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Check } from 'lucide-react';
import './ManageRatings.css';

interface Rating {
    _id: string;
    ratingValue: number;
    reviewText?: string;
    companyId?: { companyName: string };
    serviceId?: { name: string };
    customerId?: { name: string; email: string };
}

export default function ManageRatings() {
    const { admin, token } = useAuth();
    const navigate = useNavigate();
    const [ratings, setRatings] = useState<Rating[]>([]);
    const [loading, setLoading] = useState(true);
    const [companyFilter, setCompanyFilter] = useState('');
    const [serviceFilter, setServiceFilter] = useState('');

    useEffect(() => {
        if (!admin || admin.adminType !== 'superadmin') {
            navigate('/login');
            return;
        }

        fetchRatings();
    }, [admin, token, navigate, companyFilter, serviceFilter]);

    const fetchRatings = async (): Promise<void> => {
        try {
            let url = 'http://localhost:5000/api/admin/ratings?';
            const params = new URLSearchParams();
            if (companyFilter) params.append('companyId', companyFilter);
            if (serviceFilter) params.append('serviceId', serviceFilter);

            const res = await fetch(url + params.toString(), {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await res.json();
            if (data.success) {
                setRatings(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch ratings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyRating = async (ratingId: string): Promise<void> => {
        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/ratings/${ratingId}/verify`,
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
                setRatings(ratings.filter(r => r._id !== ratingId));
                alert('Rating verified successfully');
            }
        } catch (error) {
            console.error('Failed to verify rating:', error);
            alert('Error verifying rating');
        }
    };

    return (
        <div className="manage-ratings-container">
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
                <h1 className="text-gradient">Manage Ratings</h1>
            </div>

            <div className="filter-section" style={{ display: 'flex', gap: '15px', marginBottom: '20px', padding: '0 20px' }}>
                <input
                    type="text"
                    placeholder="Filter by Company ID"
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', flex: 1 }}
                />
                <input
                    type="text"
                    placeholder="Filter by Service ID"
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', flex: 1 }}
                />
            </div>

            {loading ? (
                <p style={{ textAlign: 'center', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                    Loading ratings...
                </p>
            ) : ratings.length === 0 ? (
                <div className="empty-state">
                    <p>All ratings verified! 🎉</p>
                </div>
            ) : (
                <div className="ratings-list">
                    {ratings.map((rating) => (
                        <div key={rating._id} className="rating-card">
                            <div className="rating-header">
                                <div>
                                    <h3>{rating.companyId?.companyName || 'Company'}</h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        {rating.serviceId?.name || 'Service'}
                                    </p>
                                </div>
                                <div className="rating-stars">
                                    {'⭐'.repeat(rating.ratingValue)}
                                    <span style={{ marginLeft: '8px', fontWeight: 'bold' }}>
                                        {rating.ratingValue}/5
                                    </span>
                                </div>
                            </div>
                            <div className="rating-review">
                                <p>{rating.reviewText || 'No review text provided'}</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '10px' }}>
                                    By: {rating.customerId?.name || 'Anonymous'} ({rating.customerId?.email || 'N/A'})
                                </p>
                            </div>
                            <button
                                onClick={() => handleVerifyRating(rating._id)}
                                className="verify-btn"
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: 'var(--success)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                }}
                            >
                                <Check size={18} />
                                Verify Rating
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
