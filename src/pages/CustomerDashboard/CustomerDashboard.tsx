import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { loadMyRequests } from '../../services/myRequestsService';
import {
    Home,
    FileText,
    User,
    Settings,
    Phone,
    Mail,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    Search
} from 'lucide-react';
import './CustomerDashboard.css';

interface Case {
    _id: string;
    caseId: string;
    service: string;
    subService: string;
    status: string;
    approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
    visibility?: 'LOW' | 'MEDIUM' | 'HIGH';
    rejectionReason?: string;
    createdAt: string;
    metadata?: {
        location?: string;
        plotSize?: string;
        budget?: string;
        propertyType?: string;
    };
}

const CustomerDashboard: React.FC = () => {
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [cases, setCases] = useState<Case[]>([]);
    const [loadingCases, setLoadingCases] = useState(true);

    useEffect(() => {
        fetchMyCases();
    }, []);

    const fetchMyCases = async () => {
        if (!token) return;

        try {
            setLoadingCases(true);

            // Same list as the My Requests page: every service, newest first
            const { requests } = await loadMyRequests(token);
            const allCases: Case[] = requests.map((r) => ({
                _id: r.id,
                caseId: r.caseId || '',
                service: r.serviceId,
                subService: r.typeKey || r.serviceId.toUpperCase(),
                status: r.status || 'SUBMITTED',
                approvalStatus: r.approvalStatus as Case['approvalStatus'],
                visibility: r.visibility as Case['visibility'],
                rejectionReason: r.rejectionReason,
                createdAt: r.createdAt,
                metadata: { ...(r.metadata || {}), location: r.metadata?.location || r.location }
            }));

            setCases(allCases);
        } catch (error) {
            console.error('Failed to fetch cases:', error);
        } finally {
            setLoadingCases(false);
        }
    };

    const quickActions = [
        { icon: <Home size={24} />, label: t('nav.services'), path: '/services' },
        { icon: <Search size={24} />, label: t('plot.buy_plot'), path: '/available-properties' },
        { icon: <FileText size={24} />, label: t('services.plot_services'), path: '/plot-services' },
        { icon: <CheckCircle size={24} />, label: t('services.verification'), path: '/verification/cases' },
        { icon: <User size={24} />, label: t('nav.profile'), path: '/profile' },
        { icon: <Settings size={24} />, label: t('admin.settings'), path: '/settings' }
    ];

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'SUBMITTED':
            case 'UNDER_REVIEW':
                return <Clock size={20} className="status-icon pending" />;
            case 'IN_PROGRESS':
            case 'ASSIGNED':
            case 'SITE_VISIT_SCHEDULED':
            case 'VERIFICATION_IN_PROGRESS':
                return <AlertCircle size={20} className="status-icon in-progress" />;
            case 'COMPLETED':
                return <CheckCircle size={20} className="status-icon completed" />;
            case 'CANCELLED':
                return <XCircle size={20} className="status-icon cancelled" />;
            default:
                return <Clock size={20} className="status-icon" />;
        }
    };

    const getApprovalStatusBadge = (approvalStatus?: string) => {
        if (!approvalStatus || approvalStatus === 'PENDING') {
            return (
                <div className="approval-badge approval-pending">
                    <Clock size={14} />
                    <span>Awaiting Approval</span>
                </div>
            );
        }

        if (approvalStatus === 'APPROVED') {
            return (
                <div className="approval-badge approval-approved">
                    <CheckCircle size={14} />
                    <span>Approved</span>
                </div>
            );
        }

        if (approvalStatus === 'REJECTED') {
            return (
                <div className="approval-badge approval-rejected">
                    <XCircle size={14} />
                    <span>Rejected</span>
                </div>
            );
        }

        return null;
    };

    const formatStatus = (status: string) => {
        return status.split('_').map(word =>
            word.charAt(0) + word.slice(1).toLowerCase()
        ).join(' ');
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatSubService = (subService: string) => {
        return subService.split('_').map(word =>
            word.charAt(0) + word.slice(1).toLowerCase()
        ).join(' ');
    };

    return (
        <div className="customer-dashboard">
            <div className="customer-dashboard-container">
                <div className="welcome-section">
                    <div className="welcome-content">
                        <h1>{t('common.welcome')}, {user?.fullName}!</h1>
                        <p className="welcome-subtitle">{t('common.tagline')}</p>
                    </div>
                </div>

                <div className="user-info-card">
                    <h2>Account Information</h2>
                    <div className="user-details">
                        <div className="user-detail-item">
                            <User size={20} className="detail-icon" />
                            <div>
                                <span className="detail-label">Full Name</span>
                                <span className="detail-value">{user?.fullName}</span>
                            </div>
                        </div>
                        <div className="user-detail-item">
                            <Mail size={20} className="detail-icon" />
                            <div>
                                <span className="detail-label">Email</span>
                                <span className="detail-value">{user?.email}</span>
                            </div>
                        </div>
                        <div className="user-detail-item">
                            <Phone size={20} className="detail-icon" />
                            <div>
                                <span className="detail-label">Phone</span>
                                <span className="detail-value">{user?.phoneNumber}</span>
                            </div>
                        </div>
                        <div className="user-detail-item">
                            <FileText size={20} className="detail-icon" />
                            <div>
                                <span className="detail-label">Account Type</span>
                                <span className="detail-value role-badge">{user?.role}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="quick-actions-section">
                    <h2>Quick Actions</h2>
                    <div className="quick-actions-grid">
                        {quickActions.map((action, index) => (
                            <div
                                key={index}
                                className="quick-action-card"
                                onClick={() => navigate(action.path)}
                            >
                                <div className="action-icon">{action.icon}</div>
                                <span className="action-label">{action.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Cases Section */}
                <div className="recent-cases-section">
                    <h2>Your Recent Requests</h2>
                    {loadingCases ? (
                        <div className="loading-message">Loading your requests...</div>
                    ) : cases.length > 0 ? (
                        <div className="cases-list">
                            {cases.slice(0, 5).map((caseItem) => (
                                <div key={caseItem._id} className="case-item">
                                    <div className="case-header">
                                        <div className="case-id-badge">{caseItem.caseId}</div>
                                        <div className="case-status">
                                            {getStatusIcon(caseItem.status)}
                                            <span>{formatStatus(caseItem.status)}</span>
                                        </div>
                                    </div>
                                    <h3 className="case-title">{formatSubService(caseItem.subService)}</h3>

                                    {/* Approval Status */}
                                    <div className="case-approval-section">
                                        {getApprovalStatusBadge(caseItem.approvalStatus)}
                                        {caseItem.visibility && caseItem.approvalStatus === 'APPROVED' && (
                                            <div className="visibility-badge">
                                                <span className="visibility-label">Visibility:</span>
                                                <span className="visibility-value">{caseItem.visibility}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Rejection Reason */}
                                    {caseItem.approvalStatus === 'REJECTED' && caseItem.rejectionReason && (
                                        <div className="rejection-reason">
                                            <strong>Reason:</strong> {caseItem.rejectionReason}
                                        </div>
                                    )}

                                    {caseItem.metadata && (
                                        <div className="case-metadata">
                                            {caseItem.metadata.location && (
                                                <span className="metadata-item">
                                                    📍 {caseItem.metadata.location}
                                                </span>
                                            )}
                                            {caseItem.metadata.plotSize && (
                                                <span className="metadata-item">
                                                    📏 {caseItem.metadata.plotSize}
                                                </span>
                                            )}
                                            {caseItem.metadata.budget && (
                                                <span className="metadata-item">
                                                    💰 {caseItem.metadata.budget}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                    <div className="case-date">
                                        Submitted on {formatDate(caseItem.createdAt)}
                                    </div>
                                </div>
                            ))}
                            {cases.length > 5 && (
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate('/my-requests')}
                                >
                                    View All Requests ({cases.length})
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <FileText size={48} />
                            <p>You haven't submitted any requests yet</p>
                            <button
                                onClick={() => navigate('/plot-services')}
                                className="btn btn-primary"
                            >
                                Submit Your First Request
                            </button>
                        </div>
                    )}
                </div>

                <div className="info-section">
                    <h2>Get Started</h2>
                    <p>
                        Explore our comprehensive range of property services including buying, selling,
                        renting, property verification, legal assistance, and much more.
                    </p>
                    <button
                        onClick={() => navigate('/services')}
                        className="btn btn-primary"
                    >
                        View All Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomerDashboard;
