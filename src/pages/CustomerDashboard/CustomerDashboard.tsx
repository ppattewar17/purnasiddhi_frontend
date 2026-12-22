import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { plotServicesService } from '../../services/plotServicesService';
import { partnershipService } from '../../services/partnershipService';
import { investmentService } from '../../services/investmentService';
import { nriServiceService } from '../../services/nriServiceService';
import { siteVisitService } from '../../services/siteVisitService';
import { vastuAdvisoryService } from '../../services/vastuAdvisoryService';
import {
    Home,
    FileText,
    User,
    Settings,
    LogOut,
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
    const { user, logout, token } = useAuth();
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

            // Fetch all types of requests in parallel
            const [plotResponse, partnershipRes, investmentRes, nriRes, siteVisitRes, vastuRes] = await Promise.allSettled([
                plotServicesService.getMyCases(token),
                partnershipService.getMyPartnerships(token),
                investmentService.getMyInvestments(token),
                nriServiceService.getMyNRIServices(token),
                siteVisitService.getMySiteVisits(token),
                vastuAdvisoryService.getMyVastuAdvisories(token)
            ]);

            let allCases: Case[] = [];

            // Add plot services
            if (plotResponse.status === 'fulfilled' && plotResponse.value.success) {
                allCases = [...allCases, ...(plotResponse.value.data.cases || [])];
            }

            // Add comprehensive services with proper mapping
            if (partnershipRes.status === 'fulfilled' && partnershipRes.value.data?.partnerships) {
                const mapped = partnershipRes.value.data.partnerships.map((p: any) => ({
                    _id: p._id,
                    caseId: p.caseId,
                    service: 'Partnership',
                    subService: p.partnershipType || 'SOLE_SELLING',
                    status: p.status,
                    approvalStatus: p.approvalStatus,
                    visibility: p.visibility,
                    rejectionReason: p.rejectionReason,
                    createdAt: p.createdAt,
                    metadata: {
                        location: p.propertyDetails?.location,
                        propertyType: p.propertyDetails?.propertyType
                    }
                }));
                allCases = [...allCases, ...mapped];
            }

            if (investmentRes.status === 'fulfilled' && investmentRes.value.data?.investments) {
                const mapped = investmentRes.value.data.investments.map((i: any) => ({
                    _id: i._id,
                    caseId: i.caseId,
                    service: 'Investment',
                    subService: i.investmentType || 'JOINT_VENTURE',
                    status: i.status,
                    approvalStatus: i.approvalStatus,
                    visibility: i.visibility,
                    rejectionReason: i.rejectionReason,
                    createdAt: i.createdAt,
                    metadata: {
                        location: i.projectDetails?.location
                    }
                }));
                allCases = [...allCases, ...mapped];
            }

            if (nriRes.status === 'fulfilled' && nriRes.value.data?.nriServices) {
                const mapped = nriRes.value.data.nriServices.map((n: any) => ({
                    _id: n._id,
                    caseId: n.caseId,
                    service: 'NRI Services',
                    subService: Array.isArray(n.serviceTypes) ? n.serviceTypes[0] : 'PROPERTY_INSPECTION',
                    status: n.status,
                    approvalStatus: n.approvalStatus,
                    visibility: n.visibility,
                    rejectionReason: n.rejectionReason,
                    createdAt: n.createdAt,
                    metadata: {
                        location: n.propertyDetails?.location
                    }
                }));
                allCases = [...allCases, ...mapped];
            }

            if (siteVisitRes.status === 'fulfilled' && siteVisitRes.value.data?.siteVisits) {
                const mapped = siteVisitRes.value.data.siteVisits.map((s: any) => ({
                    _id: s._id,
                    caseId: s.caseId,
                    service: 'Site Visit',
                    subService: s.visitType || 'INSPECTION',
                    status: s.status,
                    approvalStatus: s.approvalStatus,
                    visibility: s.visibility,
                    rejectionReason: s.rejectionReason,
                    createdAt: s.createdAt,
                    metadata: {
                        location: s.siteDetails?.address
                    }
                }));
                allCases = [...allCases, ...mapped];
            }

            if (vastuRes.status === 'fulfilled' && vastuRes.value.data?.vastuAdvisories) {
                const mapped = vastuRes.value.data.vastuAdvisories.map((v: any) => ({
                    _id: v._id,
                    caseId: v.caseId,
                    service: 'Vastu & Advisory',
                    subService: Array.isArray(v.serviceTypes) ? v.serviceTypes[0] : 'VASTU_CONSULTATION',
                    status: v.status,
                    approvalStatus: v.approvalStatus,
                    visibility: v.visibility,
                    rejectionReason: v.rejectionReason,
                    createdAt: v.createdAt,
                    metadata: {
                        location: v.propertyDetails?.location
                    }
                }));
                allCases = [...allCases, ...mapped];
            }

            // Sort by creation date (newest first)
            allCases.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

            setCases(allCases);
        } catch (error) {
            console.error('Failed to fetch cases:', error);
        } finally {
            setLoadingCases(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/signin');
    };

    const quickActions = [
        { icon: <Home size={24} />, label: t('nav.services'), path: '/services' },
        { icon: <Search size={24} />, label: t('plot.buy_plot'), path: '/available-plots' },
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
