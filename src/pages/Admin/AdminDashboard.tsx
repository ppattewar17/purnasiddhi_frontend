import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/adminService';
import {
    FileText,
    CheckCircle,
    XCircle,
    Eye
} from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const { t } = useTranslation();
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
        publicListings: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        if (!token) return;

        try {
            const response = await adminService.getDashboardStats(token);
            if (response.success && response.data) {
                setStats(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Pending Requests',
            value: stats.pending,
            icon: <FileText size={32} />,
            color: '#ff9800',
            bgColor: 'rgba(255, 152, 0, 0.1)',
            action: () => navigate('/admin/plots?status=PENDING')
        },
        {
            title: 'Approved Plots',
            value: stats.approved,
            icon: <CheckCircle size={32} />,
            color: '#4caf50',
            bgColor: 'rgba(76, 175, 80, 0.1)',
            action: () => navigate('/admin/plots?status=APPROVED')
        },
        {
            title: 'Rejected Requests',
            value: stats.rejected,
            icon: <XCircle size={32} />,
            color: '#f44336',
            bgColor: 'rgba(244, 67, 54, 0.1)',
            action: () => navigate('/admin/plots?status=REJECTED')
        },
        {
            title: 'Public Listings',
            value: stats.publicListings,
            icon: <Eye size={32} />,
            color: '#2196f3',
            bgColor: 'rgba(33, 150, 243, 0.1)',
            action: () => navigate('/admin/plots?status=APPROVED')
        }
    ];

    return (
        <div className="dashboard-content">
            <div className="admin-header">
                <div>
                    <h1>{t('nav.dashboard')}</h1>
                    <p>{t('common.welcome')}, {user?.fullName}</p>
                </div>
            </div>

            <div className="admin-content-wrapper">
                {loading ? (
                    <div className="loading-state">{t('common.loading')}</div>
                ) : (
                    <>
                        <div className="stats-grid">
                            {statCards.map((card, index) => (
                                <div
                                    key={index}
                                    className="stat-card"
                                    style={{
                                        background: card.bgColor,
                                        borderLeft: `4px solid ${card.color}`
                                    }}
                                    onClick={card.action}
                                >
                                    <div className="stat-icon" style={{ color: card.color }}>
                                        {card.icon}
                                    </div>
                                    <div className="stat-details">
                                        <div className="stat-value">{card.value}</div>
                                        <div className="stat-title">{card.title}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="quick-actions">
                            <h3>Quick Actions</h3>
                            <div className="action-buttons">
                                <button
                                    className="action-btn primary"
                                    onClick={() => navigate('/admin/plots?status=PENDING')}
                                >
                                    View Pending Requests
                                </button>
                                <button
                                    className="action-btn secondary"
                                    onClick={() => navigate('/admin/plots')}
                                >
                                    Manage All Plots
                                </button>
                                <button
                                    className="action-btn secondary"
                                    onClick={() => navigate('/admin/comprehensive-services')}
                                >
                                    Comprehensive Services
                                </button>
                                <button
                                    className="action-btn secondary"
                                    onClick={() => navigate('/admin/legal-assistance')}
                                >
                                    Legal & Document Assistance
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
