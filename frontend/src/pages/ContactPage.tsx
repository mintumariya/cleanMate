import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MapPin, Mail, Phone, Send, CheckCircle, Code } from 'lucide-react';

export default function ContactPage() {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: user ? user.name : '',
        email: user ? user.email : '',
        subject: '',
        message: ''
    });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (formData.message.trim()) {
            try {
                const res = await fetch('http://localhost:5000/api/support/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                if (res.ok) {
                    setSubmitted(true);
                    setTimeout(() => {
                        setSubmitted(false);
                        setFormData(prev => ({ ...prev, subject: '', message: '' }));
                    }, 3000);
                }
            } catch (err) {
                console.error('Failed to submit contact form', err);
            }
        }
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '40px 20px', minHeight: 'calc(100vh - var(--nav-height))', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="text-center mb-12">
                <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Contact Developers</h2>
                <p className="text-secondary" style={{ fontSize: '1.1rem' }}>Have a question or need technical support? Get in touch with the CleanMate engineering team.</p>
            </div>

            <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', width: '100%', maxWidth: '1000px' }}>

                {/* Contact Info Card */}
                <div className="glass-card" style={{ padding: '32px', flex: '1', minWidth: '300px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                        <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '16px', borderRadius: '50%' }}>
                            <Code size={32} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>CleanMate HQ</h3>
                            <p className="text-secondary">Engineering & Support</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                            <MapPin size={24} color="var(--primary)" />
                            <div>
                                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Address</strong>
                                <span>123 Tech Boulevard<br />Innovation City, TX 75001</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                            <Mail size={24} color="var(--primary)" />
                            <div>
                                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Email</strong>
                                <span>dev-support@cleanmate.com</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                            <Phone size={24} color="var(--primary)" />
                            <div>
                                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Phone</strong>
                                <span>+1 (800) 123-4567</span>
                                <span style={{ display: 'block', fontSize: '0.85rem' }}>Mon-Fri, 9am - 6pm EST</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Form */}
                <div className="glass-card" style={{ padding: '32px', flex: '2', minWidth: '350px' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text-primary)' }}>Send us a message</h3>

                    {submitted ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', backgroundColor: 'var(--surface-hover)', borderRadius: 'var(--radius-md)' }}>
                            <CheckCircle size={64} color="var(--success)" style={{ marginBottom: '16px' }} />
                            <h4 style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>Message Sent Successfully!</h4>
                            <p className="text-secondary mt-2">Our development team will get back to you soon.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="form-group">
                                    <label className="form-label">Your Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Your Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Subject</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="How can we help you?"
                                    value={formData.subject}
                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Message</label>
                                <textarea
                                    className="form-control"
                                    rows={5}
                                    placeholder="Describe your issue or inquiry..."
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    required
                                />
                            </div>

                            <button type="submit" className="btn btn-primary w-full mt-2" style={{ padding: '14px', fontSize: '1.1rem' }}>
                                <Send size={20} /> Send Message
                            </button>
                        </form>
                    )}
                </div>

            </div>
        </div>
    );
}
