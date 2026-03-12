import { useAuth } from '../../context/AuthContext';
import { CheckCircle, Users, Activity } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function AgentDashboard() {
    const { user } = useAuth();

    if (!user || user.role !== 'agent') {
        return <Navigate to="/login" />;
    }

    return (
        <div className="container animate-fade-in" style={{ padding: '40px 20px', minHeight: 'calc(100vh - var(--nav-height))' }}>
            <div style={{ marginBottom: '40px' }}>
                <h2 className="text-gradient" style={{ fontSize: '2.5rem' }}>Agent Dashboard</h2>
                <p className="text-secondary" style={{ fontSize: '1.1rem' }}>Manage your cleaning team and schedules, {user.name}.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '16px', borderRadius: '50%' }}>
                        <Activity size={32} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Active Jobs</h3>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>5</p>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)', padding: '16px', borderRadius: '50%' }}>
                        <CheckCircle size={32} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Completed Jobs</h3>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>142</p>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '16px', borderRadius: '50%' }}>
                        <Users size={32} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Profile Rating</h3>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>4.8 / 5</p>
                    </div>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px', color: 'var(--text-primary)' }}>Your applications and profile settings will appear here.</h3>
                <p className="text-secondary">Feature in development...</p>
            </div>
        </div>
    );
}
