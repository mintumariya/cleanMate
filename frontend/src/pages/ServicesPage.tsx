import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Home, Briefcase, Building2, ShoppingCart, AlertCircle, CheckCircle } from 'lucide-react';

interface Service {
    id?: string;
    _id?: string;
    name: string;
    price: number;
    category: string;
}

export default function ServicesPage() {
    const [activeTab, setActiveTab] = useState('House Cleaning');

    type BookingStatus = { serviceId?: string; status: 'idle' | 'error' | 'success'; message: string };
    const [bookingStatus, setBookingStatus] = useState<BookingStatus>({ status: 'idle', message: '' });
    const { services, user } = useAuth();

    const filteredServices: Service[] = (services as Service[]).filter((s: Service) => s.category === activeTab);

    const handleBook = async (service: Service) => {
        if (!user) {
            setBookingStatus({ serviceId: service.id, status: 'error', message: 'You must be logged in to book a service.' });
            return;
        }

        if (user.role !== 'customer') {
            setBookingStatus({ serviceId: service.id, status: 'error', message: 'Only customers can book services.' });
            return;
        }

        try {
            const res = await fetch('http://localhost:5000/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'user-id': user.id || ''
                },
                body: JSON.stringify({ service_id: service._id || service.id })
            });
            const data = await res.json();

            if (data.success) {
                setBookingStatus({ serviceId: service.id, status: 'success', message: 'Service booked successfully!' });
            } else {
                setBookingStatus({ serviceId: service.id, status: 'error', message: data.message || 'Failed to book service.' });
            }
        } catch (err) {
            setBookingStatus({ serviceId: service.id, status: 'error', message: 'Network error booking service.' });
        }

        // Auto clear after 3 seconds
        setTimeout(() => {
            setBookingStatus({ status: 'idle', message: '' });
        }, 3000);
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '40px 20px', minHeight: 'calc(100vh - var(--nav-height))' }}>
            <div className="text-center mb-8">
                <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Our Services</h2>
                <p className="text-secondary" style={{ fontSize: '1.1rem' }}>Select a category to view available cleaning services.</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '40px', flexWrap: 'wrap' }}>
                <button
                    className={`btn ${activeTab === 'House Cleaning' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveTab('House Cleaning')}
                    style={{ padding: '12px 24px', fontSize: '1rem' }}
                >
                    <Home size={20} /> House Cleaning
                </button>
                <button
                    className={`btn ${activeTab === 'Office Cleaning' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveTab('Office Cleaning')}
                    style={{ padding: '12px 24px', fontSize: '1rem' }}
                >
                    <Briefcase size={20} /> Office Cleaning
                </button>
                <button
                    className={`btn ${activeTab === 'Commercial Cleaning' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveTab('Commercial Cleaning')}
                    style={{ padding: '12px 24px', fontSize: '1rem' }}
                >
                    <Building2 size={20} /> Commercial Cleaning
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {filteredServices.length === 0 ? (
                    <div className="text-center" style={{ gridColumn: '1 / -1', padding: '40px' }}>
                        <p className="text-tertiary">No services found in this category.</p>
                    </div>
                ) : (
                    filteredServices.map(service => (
                        <div key={service._id || service.id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--text-primary)' }}>{service.name}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Provided by CleanMate Elite</span>
                                        <div style={{ display: 'flex', alignItems: 'center', color: 'green', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                            <CheckCircle size={14} style={{ marginRight: '2px' }} /> Suggested by Cleanmate
                                        </div>
                                    </div>
                                </div>
                                <span style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--primary)' }}>${service.price}</span>
                            </div>

                            <p className="text-secondary" style={{ marginBottom: '24px', flex: 1, marginTop: '8px' }}>
                                Professional {service.category.toLowerCase()} service designed to meet your highest expectations.
                            </p>

                            {bookingStatus.serviceId === service.id && bookingStatus.status === 'error' && (
                                <div style={{ backgroundColor: 'var(--error)', color: 'white', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <AlertCircle size={16} />
                                    <div>
                                        {bookingStatus.message}
                                        <div style={{ marginTop: '4px' }}>
                                            <Link to="/login" style={{ color: 'white', textDecoration: 'underline', marginRight: '10px' }}>Login</Link>
                                            <Link to="/register" style={{ color: 'white', textDecoration: 'underline' }}>Register</Link>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {bookingStatus.serviceId === service.id && bookingStatus.status === 'success' && (
                                <div style={{ backgroundColor: 'var(--success)', color: 'white', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <CheckCircle size={16} /> {bookingStatus.message}
                                </div>
                            )}

                            <button
                                className="btn btn-primary w-full"
                                onClick={() => handleBook(service)}
                                disabled={bookingStatus.serviceId === service.id && bookingStatus.status === 'success'}
                            >
                                <ShoppingCart size={18} />
                                {bookingStatus.serviceId === service.id && bookingStatus.status === 'success' ? 'Booked!' : 'Book Now'}
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
