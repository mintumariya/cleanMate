import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, User, Phone } from 'lucide-react';

export default function LoginPage() {
    const [searchParams] = useSearchParams();
    const [role, setRole] = useState<string | null>(null); // 'customer', 'agent', 'admin', 'superadmin'
    const [loginMethod, setLoginMethod] = useState('username'); // 'username' for admin/superadmin, 'name' or 'phone' for others
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const { login, adminLogin } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (searchParams.get('role') === 'superadmin') {
            setRole('superadmin');
            setLoginMethod('username');
        } else if (!role && searchParams.get('role')) {
            // optional: allow other roles from params
            setRole(searchParams.get('role'));
        }
    }, [searchParams, role]);

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!identifier || !password) {
            setError('Please fill in all fields.');
            return;
        }

        if (role === 'superadmin') {
            const result = await adminLogin(identifier, password);
            if (!result.success) {
                setError(result.message || 'Login failed.');
            } else {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/admin/dashboard');
                }, 1000);
            }
        } else if (role) {
            const isPhone = loginMethod === 'phone';
            const result = await login(role, identifier, password, isPhone);

            if (!result.success) {
                setError(result.message || 'Login failed.');
            } else {
                setSuccess(true);
                setTimeout(() => {
                    navigate(`/dashboard/${role}`);
                }, 1000);
            }
        }
    };

    if (!role) {
        return (
            <div className="container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: '40px 20px' }}>
                <h2 className="text-gradient mb-8" style={{ fontSize: '2.5rem' }}>Select Role to Login</h2>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button onClick={() => setRole('customer')} className="glass-card" style={{ padding: '40px', width: '250px', border: 'none', cursor: 'pointer', transition: 'transform 0.2s', textAlign: 'center' }}>
                        <User size={48} color="var(--primary)" style={{ margin: '0 auto 20px' }} />
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Login as Customer</h3>
                        <p className="text-secondary" style={{ fontSize: '0.9rem' }}>Access your cleaning services</p>
                    </button>

                    <button onClick={() => setRole('agent')} className="glass-card" style={{ padding: '40px', width: '250px', border: 'none', cursor: 'pointer', transition: 'transform 0.2s', textAlign: 'center' }}>
                        <Phone size={48} color="var(--secondary)" style={{ margin: '0 auto 20px' }} />
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Login as Agent</h3>
                        <p className="text-secondary" style={{ fontSize: '0.9rem' }}>Manage your cleaning company</p>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', padding: '40px 20px' }}>
            <div className="glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px' }}>
                <div style={{ marginBottom: '24px' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '12px', fontSize: '1.8rem' }}>
                        {role === 'superadmin' ? 'Super Admin' : role ? role.charAt(0).toUpperCase() + role.slice(1) : ''} Login
                    </h2>
                    <p className="text-secondary">Welcome back! Please enter your details.</p>
                </div>

                {success ? (
                    <div className="text-center mt-4">
                        <p style={{ color: 'var(--success)', fontWeight: 'bold' }}>Login Successful! Redirecting...</p>
                    </div>
                ) : (
                    <>
                        {role !== 'superadmin' && (
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
                                <button
                                    className={`btn flex-1 ${loginMethod === 'name' ? 'btn-primary' : 'btn-outline'}`}
                                    onClick={() => { setLoginMethod('name'); setIdentifier(''); setError(''); }}
                                >
                                    Login with Name
                                </button>
                                <button
                                    className={`btn flex-1 ${loginMethod === 'phone' ? 'btn-primary' : 'btn-outline'}`}
                                    onClick={() => { setLoginMethod('phone'); setIdentifier(''); setError(''); }}
                                >
                                    Login with Phone
                                </button>
                            </div>
                        )}

                        {error && (
                            <div className="form-group">
                                <div style={{ padding: '12px', backgroundColor: 'var(--error)', color: 'white', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>
                                    {error}
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleLogin}>
                            <div className="form-group">
                                <label className="form-label">
                                    {role === 'superadmin' ? 'Username' : loginMethod === 'name' ? 'Name' : 'Phone Number'}
                                </label>
                                <input
                                    type={role === 'superadmin' ? 'text' : loginMethod === 'name' ? 'text' : 'tel'}
                                    className="form-control"
                                    value={identifier}
                                    onChange={e => { setIdentifier(e.target.value); setError(''); }}
                                    placeholder={
                                        role === 'superadmin'
                                            ? 'Enter your username'
                                            : loginMethod === 'name'
                                                ? 'Enter your name'
                                                : 'Enter 10-digit phone'
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    value={password}
                                    onChange={e => { setPassword(e.target.value); setError(''); }}
                                    placeholder="Enter your password"
                                />
                            </div>

                            <button type="submit" className="btn btn-primary w-full mt-4" style={{ padding: '14px', fontSize: '1.1rem' }}>
                                <LogIn size={20} /> Sign In
                            </button>
                        </form>

                        {role !== 'superadmin' && (
                            <p className="text-center mt-8 text-secondary">
                                Don't have an account? <Link to="/register" style={{ fontWeight: '600' }}>Register here</Link>
                            </p>
                        )}
                    </>
                )}
            </div>
            <style>{`
        button.glass-card:hover {
          box-shadow: var(--shadow-lg);
          border-color: var(--primary);
        }
      `}</style>
        </div>
    );
}
