import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShoppingCart, Clock, CheckCircle } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function CustomerDashboard() {
    const { user } = useAuth();

    if (!user || user.role !== 'customer') {
        return <Navigate to="/login" />;
    }

    interface Booking {
        _id: string;
        date: string;
        status: string;
        service_id?: {
            name: string;
            price: number;
        };
    }
    const [bookedServices, setBookedServices] = React.useState<Booking[]>([]);

    React.useEffect(() => {
        const fetchBookings = async () => {
            if (user && user.id) {
                try {
                    const res = await fetch(`http://localhost:5000/api/bookings/${user.id}`);
                    if (res.ok) {
                        const data = await res.json();
                        setBookedServices(data);
                    }
                } catch (err) {
                    console.error('Failed to fetch bookings', err);
                }
            }
        };
        fetchBookings();
    }, [user]);

    return (
        <div className="container animate-fade-in" style={{ padding: '40px 20px', minHeight: 'calc(100vh - var(--nav-height))' }}>
            <div style={{ marginBottom: '40px' }}>
                <h2 className="text-gradient" style={{ fontSize: '2.5rem' }}>Customer Dashboard</h2>
                <p className="text-secondary" style={{ fontSize: '1.1rem' }}>Welcome back, {user.name}!</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '16px', borderRadius: '50%' }}>
                        <ShoppingCart size={32} />
                    </div>
                    <div>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{bookedServices.length}</p>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)', padding: '16px', borderRadius: '50%' }}>
                        <Clock size={32} />
                    </div>
                    <div>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{bookedServices.filter((s: Booking) => s.status === 'Scheduled').length}</p>
                    </div>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '32px' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Your Booked Services</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)' }}>Service Name</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)' }}>Scheduled Date</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)' }}>Price</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookedServices.map(booking => (
                                <tr key={booking._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '16px 12px', fontWeight: '500' }}>{booking.service_id?.name || 'Unknown Service'}</td>
                                    <td style={{ padding: '16px 12px' }}>{new Date(booking.date).toLocaleDateString()}</td>
                                    <td style={{ padding: '16px 12px' }}>${booking.service_id?.price || 0}</td>
                                    <td style={{ padding: '16px 12px' }}>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: '0.8rem',
                                            backgroundColor: booking.status === 'Completed' ? 'var(--secondary-light)' : 'var(--primary-light)',
                                            color: booking.status === 'Completed' ? 'var(--secondary-hover)' : 'var(--primary)',
                                            fontWeight: 'bold'
                                        }}>
                                            {booking.status === 'Completed' && <CheckCircle size={12} style={{ display: 'inline', marginRight: '4px' }} />}
                                            {booking.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
