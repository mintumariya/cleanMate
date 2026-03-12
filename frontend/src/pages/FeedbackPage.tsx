import { useState } from 'react';
import { MessageSquare, ThumbsUp, CheckCircle } from 'lucide-react';

export default function FeedbackPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        type: 'bug',
        message: ''
    });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/support/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setSubmitted(true);
            }
        } catch (err) {
            console.error('Failed to submit feedback form', err);
        }
    };

    if (submitted) {
        return (
            <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="glass-card text-center" style={{ padding: '60px', maxWidth: '500px' }}>
                    <ThumbsUp size={64} color="var(--primary)" style={{ margin: '0 auto 20px' }} />
                    <h2 className="mb-4">Thank You!</h2>
                    <p className="text-secondary mb-8">We appreciate your feedback to help us improve CleanMate functionality and features.</p>
                    <button onClick={() => { setSubmitted(false); setFormData({ ...formData, message: '' }) }} className="btn btn-primary">Send Another</button>
                </div>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', padding: '40px 20px' }}>
            <div className="glass-card" style={{ maxWidth: '600px', width: '100%', padding: '40px' }}>
                <div className="text-center mb-8">
                    <MessageSquare size={48} color="var(--primary)" style={{ margin: '0 auto 20px' }} />
                    <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '8px' }}>Send Feedback</h2>
                    <p className="text-secondary">Help us improve the CleanMate user experience. Contact developers.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Name (Optional)</label>
                        <input
                            type="text"
                            className="form-control"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Your Name"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email (Optional)</label>
                        <input
                            type="email"
                            className="form-control"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            placeholder="email@example.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Feedback Type</label>
                        <select
                            className="form-control"
                            value={formData.type}
                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="bug">Report a Bug</option>
                            <option value="feature">Feature Request</option>
                            <option value="improvement">UX Improvement</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Message</label>
                        <textarea
                            required
                            className="form-control"
                            rows={5}
                            value={formData.message}
                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                            placeholder="Describe your feedback in detail..."
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full mt-4" style={{ padding: '14px', fontSize: '1.1rem' }}>
                        <CheckCircle size={20} /> Submit Feedback
                    </button>
                </form>
            </div>
        </div>
    );
}
