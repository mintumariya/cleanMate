import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Check, X, Building, Mail, MapPin, FileText } from 'lucide-react';
import { Navigate } from 'react-router-dom';

interface AgentApplication {
    id?: string;
    _id?: string;
    companyName?: string;
    status?: string;
    location?: string;
    officialEmail?: string;
    registrationNumber?: string;
    registrationDetails?: string;
}

export default function SupportDashboard() {
    const { user, agents: contextAgents } = useAuth();
    const [pendingAgents, setPendingAgents] = useState<AgentApplication[]>([]);

    useEffect(() => {
        // Load pending agents from context
        if (contextAgents) {
            setPendingAgents(contextAgents.filter(a => a.status === 'pending'));
        }
    }, [contextAgents]);

    if (!user || user.role !== 'staff') {
        return <Navigate to="/login" />;
    }

    const handleApprove = async (id: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/agents/applications/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'approved' })
            });
            if (res.ok) {
                setPendingAgents(prev => prev.filter(a => a._id !== id && a.id !== id));
            }
        } catch (err) {
            console.error('Failed to approve application', err);
        }
    };

    const handleReject = async (id: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/agents/applications/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'rejected' })
            });
            if (res.ok) {
                setPendingAgents(prev => prev.filter(a => a._id !== id && a.id !== id));
            }
        } catch (err) {
            console.error('Failed to reject application', err);
        }
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '40px 20px', minHeight: 'calc(100vh - var(--nav-height))' }}>
            <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Shield size={48} color="var(--error)" />
                <div>
                    <h2 className="text-gradient" style={{ fontSize: '2.5rem' }}>Support Dashboard</h2>
                    <p className="text-secondary" style={{ fontSize: '1.1rem' }}>Manage platform operations and approve agencies.</p>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '32px' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Pending Agent Applications</h3>

                {pendingAgents.length === 0 ? (
                    <div className="text-center" style={{ padding: '40px' }}>
                        <p className="text-tertiary">No pending applications at the moment.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                        {pendingAgents.map(agent => (
                            <div key={agent._id || agent.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '20px', backgroundColor: 'var(--surface)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>

                                    <div style={{ flex: '1', minWidth: '300px' }}>
                                        <h4 style={{ fontSize: '1.2rem', marginBottom: '12px', color: 'var(--primary)' }}>{agent.companyName}</h4>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', color: 'var(--text-secondary)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={16} /> {agent.location}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Mail size={16} /> {agent.officialEmail}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Building size={16} /> {agent.registrationNumber}</div>
                                        </div>

                                        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'flex-start', gap: '8px', color: 'var(--text-secondary)' }}>
                                            <FileText size={16} style={{ marginTop: '4px' }} />
                                            <p style={{ fontSize: '0.95rem' }}>{agent.registrationDetails}</p>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px', alignSelf: 'center' }}>
                                        <button className="btn btn-secondary" onClick={() => handleApprove((agent._id || agent.id) as string)}>
                                            <Check size={18} /> Approve
                                        </button>
                                        <button className="btn btn-outline" style={{ color: 'var(--error)', borderColor: 'var(--error)' }} onClick={() => handleReject((agent._id || agent.id) as string)}>
                                            <X size={18} /> Reject
                                        </button>
                                    </div>

                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
