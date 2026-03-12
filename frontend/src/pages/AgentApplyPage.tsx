import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Upload, FileText, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AgentApplyPage() {
    const [formData, setFormData] = useState({
        companyName: '',
        location: '',
        officialEmail: '',
        phone: '',
        registrationDetails: '',
        registrationNumber: '',
    });
    const [submitted, setSubmitted] = useState(false);
    const { applyAgent } = useAuth();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const res: any = await applyAgent(formData);
        if (res.success) {
            setSubmitted(true);
        } else {
            alert((res.message || 'Error submitting application') + (res.errorMsg ? `\nDetails: ${res.errorMsg}` : ''));
        }
    };

    if (submitted) {
        return (
            <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="glass-card text-center" style={{ padding: '60px', maxWidth: '500px' }}>
                    <CheckCircle size={64} color="var(--success)" style={{ margin: '0 auto 20px' }} />
                    <h2 className="mb-4">Application Sent</h2>
                    <p className="text-secondary mb-8">Wait for approval from the administrator. We will review your documents and get back to you soon.</p>
                    <Link to="/" className="btn btn-primary">Return to Home</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', padding: '40px 20px' }}>
            <div className="glass-card" style={{ maxWidth: '700px', width: '100%', padding: '40px' }}>
                <div className="text-center mb-8">
                    <Briefcase size={48} color="var(--primary)" style={{ margin: '0 auto 20px' }} />
                    <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '8px' }}>Partner with CleanMate</h2>
                    <p className="text-secondary">Grow your cleaning business by joining our trusted network of agents.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group">
                            <label className="form-label">Company Name</label>
                            <input
                                type="text"
                                required
                                className="form-control"
                                value={formData.companyName}
                                onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Location (City, Area)</label>
                            <input
                                type="text"
                                required
                                className="form-control"
                                value={formData.location}
                                onChange={e => setFormData({ ...formData, location: e.target.value })}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group">
                            <label className="form-label">Official Email ID</label>
                            <input
                                type="email"
                                required
                                className="form-control"
                                value={formData.officialEmail}
                                onChange={e => setFormData({ ...formData, officialEmail: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Phone Number</label>
                            <input
                                type="tel"
                                required
                                className="form-control"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Registration Number</label>
                        <input
                            type="text"
                            required
                            className="form-control"
                            value={formData.registrationNumber}
                            onChange={e => setFormData({ ...formData, registrationNumber: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Registration Details (Brief outline)</label>
                        <textarea
                            required
                            className="form-control"
                            rows={3}
                            value={formData.registrationDetails}
                            onChange={e => setFormData({ ...formData, registrationDetails: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Document Uploads (MOA, NOC, ID Proofs)</label>
                        <div style={{ padding: '30px', border: '2px dashed var(--border)', borderRadius: 'var(--radius-md)', textAlign: 'center', backgroundColor: 'var(--surface-hover)', cursor: 'pointer' }}>
                            <Upload size={32} color="var(--text-tertiary)" style={{ margin: '0 auto 10px' }} />
                            <p className="text-secondary mb-2">Click to upload or drag & drop</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>PDF, JPG, PNG (Max 5MB each)</p>
                            {/* Mock file input */}
                            <input type="file" multiple style={{ display: 'none' }} id="file-upload" />
                            <label htmlFor="file-upload" className="btn btn-outline btn-sm mt-4">Browse Files</label>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-full mt-4" style={{ padding: '14px', fontSize: '1.1rem' }}>
                        <FileText size={20} /> Submit Application
                    </button>
                </form>
            </div>
        </div>
    );
}
