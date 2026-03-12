import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    role?: string;
}

interface Admin {
    id: string;
    username: string;
    email: string;
    adminType: 'superadmin' | 'companyadmin';
    companyId?: string;
}

interface Service {
    id?: string;
    name?: string;
    description?: string;
}

interface Agent {
    id?: string;
    companyName?: string;
    status?: string;
}

interface AuthContextType {
    user: User | null;
    admin: Admin | null;
    token: string | null;
    users: User[];
    services: Service[];
    agents: Agent[];
    login: (role: string, identifier: string, password: string, isPhone: boolean) => Promise<{ success: boolean; user?: User; message?: string }>;
    adminLogin: (username: string, password: string) => Promise<{ success: boolean; admin?: Admin; message?: string }>;
    logout: () => void;
    adminLogout: () => void;
    register: (userData: any) => Promise<{ success: boolean; user?: User; message?: string }>;
    applyAgent: (agentData: any) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

const API_URL = 'http://localhost:5000/api';

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState(null);
    const [admin, setAdmin] = useState<Admin | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [agents, setAgents] = useState<Agent[]>([]); // for pending applications
    const [services, setServices] = useState<Service[]>([]);

    // 1. Initialize data on load
    useEffect(() => {
        // Load persist user from LocalStorage
        const storedUser = localStorage.getItem('cleanmate_currentUser');
        const storedAdmin = localStorage.getItem('cleanmate_admin');
        const storedToken = localStorage.getItem('cleanmate_token');

        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        if (storedAdmin) {
            setAdmin(JSON.parse(storedAdmin));
        }
        if (storedToken) {
            setToken(storedToken);
        }

        fetchServices();
        fetchPendingAgents();
    }, []);

    // 2. Fetch Services from Backend
    const fetchServices = async (): Promise<void> => {
        try {
            const res = await fetch(`${API_URL}/services`);
            const data = await res.json();
            setServices(data);
        } catch (error) {
            console.error('Failed to fetch services', error);
        }
    };

    // 3. Fetch Agents (Only works if we have an admin token, mocked for now)
    const fetchPendingAgents = async (): Promise<void> => {
        try {
            const res = await fetch(`${API_URL}/agents/applications`);
            if (res.ok) {
                const data = await res.json();
                setAgents(data);
            }
        } catch (error) {
            console.error('Failed to fetch agents', error);
        }
    };

    // 4. Register
    const register = async (userData: any): Promise<{ success: boolean; user?: User; message?: string }> => {
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            const data = await res.json();

            if (data.success) {
                setUser(data.user);
                localStorage.setItem('cleanmate_currentUser', JSON.stringify(data.user));
                return { success: true, user: data.user };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            return { success: false, message: 'Network error occurred during registration.' };
        }
    };

    // 5. Admin Login
    const adminLogin = async (username: string, password: string): Promise<{ success: boolean; admin?: Admin; message?: string }> => {
        try {
            const res = await fetch(`${API_URL}/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (res.ok && data.success) {
                setAdmin(data.admin);
                setToken(data.token);
                localStorage.setItem('cleanmate_admin', JSON.stringify(data.admin));
                localStorage.setItem('cleanmate_token', data.token);
                return { success: true, admin: data.admin };
            } else {
                return { success: false, message: data.message || 'Admin login failed.' };
            }
        } catch (error) {
            return { success: false, message: 'Network error occurred during login.' };
        }
    };

    // 6. Login
    const login = async (role: string, identifier: string, password: string, isPhone: boolean): Promise<{ success: boolean; user?: User; message?: string }> => {
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role, identifier, password, isPhone })
            });
            const data = await res.json();

            if (res.ok && data.success) {
                setUser(data.user);
                localStorage.setItem('cleanmate_currentUser', JSON.stringify(data.user));
                return { success: true, user: data.user };
            } else {
                return { success: false, message: data.message || 'Login failed.' };
            }
        } catch (error) {
            return { success: false, message: 'Network error occurred during login.' };
        }
    };

    // 7. Logout
    const logout = (): void => {
        setUser(null);
        localStorage.removeItem('cleanmate_currentUser');
    };

    // 8. Admin Logout
    const adminLogout = (): void => {
        setAdmin(null);
        setToken(null);
        localStorage.removeItem('cleanmate_admin');
        localStorage.removeItem('cleanmate_token');
    };

    // 9. Apply Agent
    const applyAgent = async (agentData: any): Promise<{ success: boolean; message?: string }> => {
        try {
            // Because we have file uploads mocked with Multer, we send FormData
            const formData = new FormData();
            formData.append('companyName', agentData.companyName);
            formData.append('location', agentData.location);
            formData.append('officialEmail', agentData.officialEmail);
            formData.append('phone', agentData.phone);
            formData.append('registrationNumber', agentData.registrationNumber);
            formData.append('registrationDetails', agentData.registrationDetails);

            const res = await fetch(`${API_URL}/agents/apply`, {
                method: 'POST',
                body: formData // no Content-Type header needed for FormData
            });

            const data = await res.json();
            if (data.success) {
                // Refresh local agent list
                fetchPendingAgents();
                return { success: true };
            }
            return { success: false, message: data.message, errorMsg: data.errorMsg } as any;
        } catch (error: any) {
            return { success: false, message: 'Error submitting application.', errorMsg: error.message } as any;
        }
    };

    return (
        <AuthContext.Provider value={{ user, admin, token, users: [], services, agents, login, adminLogin, logout, adminLogout, register, applyAgent }}>
            {children}
        </AuthContext.Provider>
    );
};
