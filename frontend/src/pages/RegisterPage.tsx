import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, UserPlus, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        password: '',
        location: '',
        role: 'customer'
    });
    const [errors, setErrors] = useState<Record<string, string | null | undefined>>({});
    const [success, setSuccess] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Phone number must be exactly 10 digits';
        if (!formData.email.includes('@')) newErrors.email = 'Email must contain @ symbol';
        if (!formData.password) newErrors.password = 'Password is required';
        if (!formData.location.trim()) newErrors.location = 'Location is required';
        return newErrors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        const result = await register(formData);
        if (!result.success) {
            setErrors({ form: result.message });
        } else {
            setSuccess(true);
            setTimeout(() => {
                navigate(`/dashboard/${formData.role}`);
            }, 1500);
        }
    };

    const handleLocation = () => {
        // Simulate fetching location
        setFormData(prev => ({ ...prev, location: 'Current City, State' }));
    };

    if (success) {
        return (
            <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="glass-card text-center" style={{ padding: '60px', maxWidth: '500px' }}>
                    <CheckCircle size={64} color="var(--success)" style={{ margin: '0 auto 20px' }} />
                    <h2>Successfully Registered!</h2>
                    <p className="mt-4 text-secondary">Redirecting to your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', padding: '40px 20px' }}>
            <div className="glass-card" style={{ maxWidth: '600px', width: '100%', padding: '40px' }}>
                <div className="text-center mb-8">
                    <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '8px' }}>Create an Account</h2>
                    <p className="text-secondary">Join CleanMate the ultimate cleaning solution</p>
                </div>

                {errors.form && (
                    <div className="form-group">
                        <div style={{ padding: '12px', backgroundColor: 'var(--error)', color: 'white', borderRadius: 'var(--radius-md)' }}>
                            {errors.form}
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Name</label>
                        <input
                            type="text"
                            className={`form-control ${errors.name ? 'error' : ''}`}
                            value={formData.name}
                            onChange={e => { setFormData({ ...formData, name: e.target.value }); setErrors({ ...errors, name: null }) }}
                            placeholder="Full Name"
                        />
                        {errors.name && <span className="error-text">{errors.name}</span>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group">
                            <label className="form-label">Phone Number</label>
                            <input
                                type="text"
                                className={`form-control ${errors.phone ? 'error' : ''}`}
                                value={formData.phone}
                                onChange={e => { setFormData({ ...formData, phone: e.target.value }); setErrors({ ...errors, phone: null }) }}
                                placeholder="10 digit number"
                            />
                            {errors.phone && <span className="error-text">{errors.phone}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className={`form-control ${errors.email ? 'error' : ''}`}
                                value={formData.email}
                                onChange={e => { setFormData({ ...formData, email: e.target.value }); setErrors({ ...errors, email: null }) }}
                                placeholder="email@example.com"
                            />
                            {errors.email && <span className="error-text">{errors.email}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className={`form-control ${errors.password ? 'error' : ''}`}
                            value={formData.password}
                            onChange={e => { setFormData({ ...formData, password: e.target.value }); setErrors({ ...errors, password: null }) }}
                            placeholder="Enter secure password"
                        />
                        {errors.password && <span className="error-text">{errors.password}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Location</label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input
                                type="text"
                                className={`form-control ${errors.location ? 'error' : ''}`}
                                value={formData.location}
                                onChange={e => { setFormData({ ...formData, location: e.target.value }); setErrors({ ...errors, location: null }) }}
                                placeholder="Enter City, Area"
                            />
                            <button type="button" className="btn btn-outline" onClick={handleLocation} title="Use Current Location">
                                <MapPin size={20} />
                            </button>
                        </div>
                        {errors.location && <span className="error-text">{errors.location}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Role</label>
                        <select
                            className="form-control"
                            value={formData.role}
                            onChange={e => setFormData({ ...formData, role: e.target.value })}
                        >
                            <option value="customer">Customer</option>
                            <option value="agent">Agent</option>
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary w-full mt-4" style={{ padding: '14px', fontSize: '1.1rem' }}>
                        <UserPlus size={20} /> Register Account
                    </button>

                    <p className="text-center mt-8 text-secondary">
                        Already have an account? <Link to="/login" style={{ fontWeight: '600' }}>Login here</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
