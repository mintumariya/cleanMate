import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { PhoneCall, MessageSquare, Briefcase, Search, LogIn, UserPlus } from 'lucide-react';
import WelcomePage from './pages/WelcomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import AgentApplyPage from './pages/AgentApplyPage';
import ServicesPage from './pages/ServicesPage';
import ContactPage from './pages/ContactPage';
import FeedbackPage from './pages/FeedbackPage';
import CustomerDashboard from './pages/dashboards/CustomerDashboard';
import AgentDashboard from './pages/dashboards/AgentDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import SuperAdminDashboard from './pages/dashboards/SuperAdminDashboard';
import VerifyAgents from './pages/dashboards/VerifyAgents';
import ManageCompanies from './pages/dashboards/ManageCompanies';
import ManageRatings from './pages/dashboards/ManageRatings';
import ManageFeedbacks from './pages/dashboards/ManageFeedbacks';
import ReviewComplaints from './pages/dashboards/ReviewComplaints';
import { useAuth } from './context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <Link to={location.pathname === '/login' ? '/login?role=superadmin' : '/'} className="nav-brand">
          <span className="text-gradient">CleanMate</span>
        </Link>
        <div className="nav-links">
          <Link to="/services" className="nav-link flex items-center gap-2"><Search size={18} /> Services</Link>
          <Link to="/contact" className="nav-link flex items-center gap-2"><PhoneCall size={18} /> Contact Us</Link>
          <Link to="/feedback" className="nav-link flex items-center gap-2"><MessageSquare size={18} /> Feedback</Link>
          <Link to="/apply-agent" className="nav-link flex items-center gap-2"><Briefcase size={18} /> Apply as Agent</Link>

          {user ? (
            <div className="flex items-center gap-4">
              <Link to={`/dashboard/${user.role}`} className="btn btn-outline">Dashboard</Link>
              <button onClick={handleLogout} className="btn btn-ghost">Logout</button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="btn btn-ghost flex items-center gap-2"><LogIn size={18} /> Login</Link>
              <Link to="/register" className="btn btn-primary flex items-center gap-2"><UserPlus size={18} /> Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/apply-agent" element={<AgentApplyPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />

          <Route path="/dashboard/customer" element={<CustomerDashboard />} />
          <Route path="/dashboard/agent" element={<AgentDashboard />} />
          <Route path="/dashboard/admin" element={<AdminDashboard />} />

          {/* Super Admin Routes */}
          <Route path="/admin/dashboard" element={<SuperAdminDashboard />} />
          <Route path="/admin/verify-agents" element={<VerifyAgents />} />
          <Route path="/admin/manage-companies" element={<ManageCompanies />} />
          <Route path="/admin/manage-ratings" element={<ManageRatings />} />
          <Route path="/admin/manage-feedbacks" element={<ManageFeedbacks />} />
          <Route path="/admin/review-complaints" element={<ReviewComplaints />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
