import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, Building2, Star, MessageSquare, AlertCircle, LogOut, FileText } from 'lucide-react';
import './SuperAdminDashboard.css';

interface DashboardData {
    adminType: string;
    newApplications: number;
    newFeedbacks: number;
    newComplaints: number;
    unverifiedRatings: number;
    pendingCompanies: number;
}

export default function SuperAdminDashboard() {
    const { admin, token, adminLogout } = useAuth();
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Redirect if not logged in as super admin
        if (!admin || admin.adminType !== 'superadmin') {
            navigate('/login');
            return;
        }

        // Fetch dashboard data
        fetchDashboardData();
    }, [admin, token, navigate]);

    const fetchDashboardData = async (): Promise<void> => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/dashboard', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const data = await res.json();
            if (data.success) {
                setDashboardData(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = (): void => {
        adminLogout();
        navigate('/login');
    };

    const handleNavigation = (path: string): void => {
        navigate(path);
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Loading Dashboard...</p>
            </div>
        );
    }

    if (!dashboardData) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <p style={{ fontSize: '1.2rem', color: 'var(--error)' }}>Failed to load dashboard data</p>
            </div>
        );
    }

    const menuItems = [
        {
            id: 'verify-agent',
            title: 'Verify Agent',
            icon: CheckCircle,
            color: '#4CAF50',
            badge: dashboardData.newApplications,
            path: '/admin/verify-agents',
            description: 'Verify agent applications'
        },
        {
            id: 'manage-companies',
            title: 'Manage Companies',
            icon: Building2,
            color: '#2196F3',
            badge: dashboardData.pendingCompanies,
            path: '/admin/manage-companies',
            description: 'Manage registered companies'
        },
        {
            id: 'manage-ratings',
            title: 'Manage Ratings',
            icon: Star,
            color: '#FF9800',
            badge: dashboardData.unverifiedRatings,
            path: '/admin/manage-ratings',
            description: 'Verify customer ratings'
        },
        {
            id: 'manage-feedbacks',
            title: 'Manage Feedbacks',
            icon: MessageSquare,
            color: '#9C27B0',
            badge: dashboardData.newFeedbacks,
            path: '/admin/manage-feedbacks',
            description: 'Review customer feedbacks'
        },
        {
            id: 'review-complaints',
            title: 'Review Complaints',
            icon: AlertCircle,
            color: '#F44336',
            badge: dashboardData.newComplaints,
            path: '/admin/review-complaints',
            description: 'Review customer complaints'
        },
        {
            id: 'system-reports',
            title: 'System Reports',
            icon: FileText,
            color: '#607D8B',
            badge: 0,
            path: '/admin/dashboard', // Placeholder for now
            description: 'View platform analytics'
        },
    ];

    return (
        <div className="super-admin-container">
            <div className="super-admin-header">
                <div>
                    <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>
                        Welcome, {admin?.username || 'Super Admin'}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                        Manage all platform activities and services
                    </p>
                </div>
                <button
                    onClick={handleLogout}
                    className="logout-btn"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 20px',
                        backgroundColor: 'var(--error)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                    }}
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>

            <div className="dashboard-grid">
                {menuItems.map((item) => {
                    const IconComponent = item.icon;
                    return (
                        <div
                            key={item.id}
                            className="dashboard-card"
                            onClick={() => handleNavigation(item.path)}
                            style={{
                                cursor: 'pointer',
                                position: 'relative',
                                transition: 'transform 0.3s, box-shadow 0.3s',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
                            }}
                        >
                            {/* Badge */}
                            {item.badge > 0 && (
                                <div
                                    className="badge"
                                    style={{
                                        position: 'absolute',
                                        top: '15px',
                                        right: '15px',
                                        backgroundColor: item.color,
                                        color: 'white',
                                        borderRadius: '50%',
                                        width: '45px',
                                        height: '45px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.85rem',
                                        fontWeight: 'bold',
                                    }}
                                >
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{item.badge}</div>
                                        <div style={{ fontSize: '0.7rem' }}>new</div>
                                    </div>
                                </div>
                            )}

                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '20px',
                                    height: '100%',
                                }}
                            >
                                <div
                                    style={{
                                        backgroundColor: item.color,
                                        borderRadius: '12px',
                                        padding: '20px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <IconComponent size={40} color="white" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.3rem', marginBottom: '8px', color: 'var(--text-primary)' }}>
                                        {item.title}
                                    </h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
