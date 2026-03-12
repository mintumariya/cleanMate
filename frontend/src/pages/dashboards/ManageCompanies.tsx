import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Eye, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import './ManageCompanies.css';

interface Company {
    _id: string;
    companyName: string;
    officialEmail: string;
    phone?: string;
    location: string;
    branches?: string[];
    registrationNumber: string;
    status: string;
    isTrusted: boolean;
    averageRating?: number;
    complaintCount?: number;
}

export default function ManageCompanies() {
    const { admin, token } = useAuth();
    const navigate = useNavigate();
    const [companies, setCompanies] = useState<Company[]>([]);
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (!admin || admin.adminType !== 'superadmin') {
            navigate('/login');
            return;
        }

        fetchCompanies();
    }, [admin, token, filter]);

    const fetchCompanies = async () => {
        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/companies?status=${filter}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            const data = await res.json();
            if (data.success) {
                setCompanies(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch companies:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCompanyDetails = async (id: string): Promise<void> => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/companies/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await res.json();
            if (data.success) {
                setSelectedCompany(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch company details:', error);
        }
    };

    const handleRemove = async (companyId: string, companyName: string): Promise<void> => {
        const confirmed = window.confirm(
            `Are you sure you want to remove "${companyName}" from Cleanmate?`
        );
        if (!confirmed) return;

        const reason = prompt('Provide a reason for removal:');
        if (!reason) return;

        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/companies/${companyId}/remove`,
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
                alert('Company removed successfully');
                setSelectedCompany(null);
                fetchCompanies();
            }
        } catch (error) {
            console.error('Failed to remove company:', error);
            alert('Error removing company');
        }
    };

    const handleReview = async (companyId: string): Promise<void> => {
        const warningMessage = prompt('Enter warning message for the company:');
        if (!warningMessage) return;

        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/companies/${companyId}/review`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ warningMessage }),
                }
            );
            const data = await res.json();
            if (data.success) {
                alert('Warning sent to company');
            }
        } catch (error) {
            console.error('Failed to send warning:', error);
            alert('Error sending warning');
        }
    };

    const handleTrust = async (companyId: string): Promise<void> => {
        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/companies/${companyId}/trust`,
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
                alert('Company marked as trusted');
                setSelectedCompany(null);
                fetchCompanies();
            }
        } catch (error) {
            console.error('Failed to mark as trusted:', error);
            alert('Error marking company as trusted');
        }
    };

    if (!selectedCompany) {
        return (
            <div className="manage-companies-container">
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
                    <h1 className="text-gradient">Manage Companies</h1>
                </div>

                <div className="filter-section">
                    {['all', 'applied', 'pending', 'approved', 'rejected'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`filter-btn ${filter === f ? 'active' : ''}`}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '20px',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                backgroundColor: filter === f ? 'var(--primary)' : '#e0e0e0',
                                color: filter === f ? 'white' : 'var(--text-primary)',
                                transition: 'all 0.3s',
                            }}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p style={{ textAlign: 'center', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                        Loading companies...
                    </p>
                ) : companies.length === 0 ? (
                    <div className="empty-state">
                        <p>No companies found with filter: {filter}</p>
                    </div>
                ) : (
                    <div className="companies-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Company Name</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                    <th>Trusted</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {companies.map((company) => (
                                    <tr key={company._id}>
                                        <td>{company.companyName}</td>
                                        <td>{company.officialEmail}</td>
                                        <td>
                                            <span
                                                style={{
                                                    padding: '4px 8px',
                                                    backgroundColor:
                                                        company.status === 'approved'
                                                            ? '#4CAF50'
                                                            : company.status === 'pending'
                                                            ? '#FF9800'
                                                            : company.status === 'applied'
                                                            ? '#2196F3'
                                                            : '#F44336',
                                                    color: 'white',
                                                    borderRadius: '4px',
                                                    fontSize: '0.85rem',
                                                }}
                                            >
                                                {company.status}
                                            </span>
                                        </td>
                                        <td>
                                            {company.isTrusted ? (
                                                <CheckCircle size={20} color="green" />
                                            ) : (
                                                <span style={{ color: 'var(--text-secondary)' }}>—</span>
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => fetchCompanyDetails(company._id)}
                                                className="details-btn"
                                                style={{
                                                    padding: '6px 12px',
                                                    backgroundColor: 'var(--primary)',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.85rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                }}
                                            >
                                                <Eye size={16} />
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="manage-companies-container">
            <div className="header-section">
                <button
                    onClick={() => setSelectedCompany(null)}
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

            <div className="company-details-container">
                <div className="company-header">
                    <div>
                        <h1 className="text-gradient">{selectedCompany.companyName}</h1>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>
                            {selectedCompany.isTrusted && (
                                <span style={{ color: 'green', fontWeight: 'bold' }}>✓ Suggested by Cleanmate</span>
                            )}
                        </p>
                    </div>
                </div>

                <div className="company-info-grid">
                    <div className="info-section">
                        <h2>Contact Information</h2>
                        <div className="info-item">
                            <label>Email</label>
                            <p>{selectedCompany.officialEmail}</p>
                        </div>
                        <div className="info-item">
                            <label>Phone</label>
                            <p>{selectedCompany.phone || 'N/A'}</p>
                        </div>
                        <div className="info-item">
                            <label>Location</label>
                            <p>{selectedCompany.location}</p>
                        </div>
                        <div className="info-item">
                            <label>Branches</label>
                            <p>{selectedCompany.branches?.join(', ') || 'N/A'}</p>
                        </div>
                    </div>

                    <div className="info-section">
                        <h2>Business Information</h2>
                        <div className="info-item">
                            <label>Registration Number</label>
                            <p>{selectedCompany.registrationNumber}</p>
                        </div>
                        <div className="info-item">
                            <label>Status</label>
                            <p>
                                <span
                                    style={{
                                        padding: '4px 8px',
                                        backgroundColor:
                                            selectedCompany.status === 'approved'
                                                ? '#4CAF50'
                                                : '#FF9800',
                                        color: 'white',
                                        borderRadius: '4px',
                                    }}
                                >
                                    {selectedCompany.status.toUpperCase()}
                                </span>
                            </p>
                        </div>
                        <div className="info-item">
                            <label>Average Rating</label>
                            <p style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                                ⭐ {selectedCompany.averageRating?.toFixed(1) || 'N/A'}
                            </p>
                        </div>
                        <div className="info-item">
                            <label>Complaints</label>
                            <p style={{ color: (selectedCompany.complaintCount ?? 0) > 0 ? 'var(--error)' : 'green' }}>
                                {selectedCompany.complaintCount ?? 0}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="action-buttons">
                    <button
                        onClick={() => handleRemove(selectedCompany._id, selectedCompany.companyName)}
                        className="remove-btn"
                        style={{
                            padding: '12px 20px',
                            backgroundColor: 'var(--error)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}
                    >
                        <Trash2 size={18} />
                        Remove
                    </button>
                    <button
                        onClick={() => handleReview(selectedCompany._id)}
                        className="review-btn"
                        style={{
                            padding: '12px 20px',
                            backgroundColor: 'var(--warning)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}
                    >
                        <AlertTriangle size={18} />
                        Review (Send Warning)
                    </button>
                    {!selectedCompany.isTrusted && (
                        <button
                            onClick={() => handleTrust(selectedCompany._id)}
                            className="trust-btn"
                            style={{
                                padding: '12px 20px',
                                backgroundColor: 'var(--success)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '0.95rem',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}
                        >
                            <CheckCircle size={18} />
                            Mark as Trusted
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
