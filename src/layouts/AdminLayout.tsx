import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import {
    LayoutDashboard,
    FileText,
    LogOut,
    Menu,
    X,
    Briefcase,
    Users,
    TrendingUp,
    Calendar
} from 'lucide-react';
import './AdminLayout.css';

const AdminLayout: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();
    const { t } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <h2>{t('admin.dashboard')}</h2>
                    <button
                        className="sidebar-toggle"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                    >
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${isActive('/admin/dashboard') ? 'active' : ''}`}
                        onClick={() => navigate('/admin/dashboard')}
                    >
                        <LayoutDashboard size={20} />
                        {sidebarOpen && <span>{t('nav.dashboard')}</span>}
                    </button>

                    {/* Lead Management - ONLY 3 ITEMS (Phase 2) */}
                    <div className="nav-section-header">
                        <TrendingUp size={18} />
                        {sidebarOpen && <span>Lead Management</span>}
                    </div>

                    <button
                        className={`nav-item ${location.pathname.startsWith('/admin/leads/interested-plot-users') ? 'active' : ''}`}
                        onClick={() => navigate('/admin/leads/interested-plot-users')}
                    >
                        <Users size={20} />
                        {sidebarOpen && <span>Interested Users</span>}
                    </button>

                    <button
                        className={`nav-item ${isActive('/admin/calendar') ? 'active' : ''}`}
                        onClick={() => navigate('/admin/calendar')}
                    >
                        <Calendar size={20} />
                        {sidebarOpen && <span>Calendar & Meetings</span>}
                    </button>

                    {/* Other Sections */}
                    <div className="nav-divider"></div>

                    <button
                        className={`nav-item ${isActive('/admin/plots') ? 'active' : ''}`}
                        onClick={() => navigate('/admin/plots')}
                    >
                        <FileText size={20} />
                        {sidebarOpen && <span>{t('admin.cases')}</span>}
                    </button>
                    <button
                        className={`nav-item ${isActive('/admin/comprehensive-services') ? 'active' : ''}`}
                        onClick={() => navigate('/admin/comprehensive-services')}
                    >
                        <Briefcase size={20} />
                        {sidebarOpen && <span>Comprehensive Services</span>}
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <button className="logout-btn" onClick={handleLogout}>
                        <LogOut size={20} />
                        {sidebarOpen && <span>{t('nav.logout')}</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area - This will render nested routes */}
            <main className="admin-main">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
