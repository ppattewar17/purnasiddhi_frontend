import React from 'react';
import { Link } from 'react-router-dom';
import {
    Home,
    FileText,
    TrendingUp,
    Users,
    MessageSquare,
    Settings,
    BarChart3,
    CheckCircle
} from 'lucide-react';
import './Dashboard.css';

const Dashboard: React.FC = () => {
    const stats = [
        { label: 'Active Listings', value: '24', icon: <Home size={24} />, color: '#2c5f2d' },
        { label: 'Pending Requests', value: '12', icon: <FileText size={24} />, color: '#d4af37' },
        { label: 'This Month Revenue', value: '₹2.4L', icon: <TrendingUp size={24} />, color: '#1976d2' },
        { label: 'Total Clients', value: '156', icon: <Users size={24} />, color: '#7b1fa2' }
    ];

    const recentActivities = [
        { id: 1, text: 'New property listing added - Plot in Pune', time: '2 hours ago', status: 'success' },
        { id: 2, text: 'Verification request received - 7/12 Extract', time: '5 hours ago', status: 'pending' },
        { id: 3, text: 'NRI client site visit scheduled', time: '1 day ago', status: 'success' },
        { id: 4, text: 'Partnership proposal under review', time: '2 days ago', status: 'pending' }
    ];

    const quickLinks = [
        { label: 'View All Services', path: '/services', icon: <FileText size={20} /> },
        { label: 'Add New Listing', path: '/add-listing', icon: <Home size={20} /> },
        { label: 'Client Management', path: '/clients', icon: <Users size={20} /> },
        { label: 'Reports & Analytics', path: '/analytics', icon: <BarChart3 size={20} /> },
        { label: 'Messages', path: '/messages', icon: <MessageSquare size={20} /> },
        { label: 'Settings', path: '/settings', icon: <Settings size={20} /> }
    ];

    return (
        <div className="dashboard">
            <div className="dashboard-container">
                <div className="dashboard-header">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Welcome back! Here's what's happening with your properties.</p>
                    </div>
                </div>

                <div className="stats-grid">
                    {stats.map((stat, index) => (
                        <div key={index} className="stat-card" style={{ borderTopColor: stat.color }}>
                            <div className="stat-icon" style={{ color: stat.color }}>
                                {stat.icon}
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{stat.value}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="dashboard-grid">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2>Recent Activity</h2>
                        </div>
                        <div className="activity-list">
                            {recentActivities.map((activity) => (
                                <div key={activity.id} className="activity-item">
                                    <div className={`activity-status ${activity.status}`}>
                                        <CheckCircle size={16} />
                                    </div>
                                    <div className="activity-content">
                                        <p>{activity.text}</p>
                                        <span className="activity-time">{activity.time}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2>Quick Actions</h2>
                        </div>
                        <div className="quick-links-grid">
                            {quickLinks.map((link, index) => (
                                <Link key={index} to={link.path} className="quick-link">
                                    <div className="quick-link-icon">{link.icon}</div>
                                    <span>{link.label}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
