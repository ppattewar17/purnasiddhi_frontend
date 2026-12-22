import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    partnershipAdminService,
    investmentAdminService,
    nriServiceAdminService,
    siteVisitAdminService,
    vastuAdvisoryAdminService,
    legalAssistanceAdminService,
    agentPartnerAdminService,
    farmDevelopmentAdminService,
    companyPartnershipAdminService
} from '../../services/adminComprehensiveService';
import {
    Handshake,
    TrendingUp,
    Plane,
    Ruler,
    Compass,
    Scale,
    Users,
    Sprout,
    Building2,
    FileText,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    ArrowLeft,
    ThumbsUp,
    ThumbsDown,
    X as CloseIcon
} from 'lucide-react';
import './ComprehensiveServicesAdmin.css';

interface ServiceStats {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
}

const ComprehensiveServicesAdmin: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        partnership: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        investment: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        nriService: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        siteVisit: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        vastuAdvisory: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        legalAssistance: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        agentPartner: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        farmDevelopment: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats,
        companyPartnership: { total: 0, pending: 0, inProgress: 0, completed: 0 } as ServiceStats
    });

    const [requests, setRequests] = useState<any[]>([]);
    const [selectedRequest, setSelectedRequest] = useState<any>(null);
    const [showModal, setShowModal] = useState(false);
    const [showApprovalModal, setShowApprovalModal] = useState(false);
    const [approvalAction, setApprovalAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
    const [rejectionReason, setRejectionReason] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchAllStats();
    }, []);

    useEffect(() => {
        if (activeTab !== 'overview') {
            fetchRequests(activeTab);
        }
    }, [activeTab]);

    const fetchAllStats = async () => {
        if (!token) return;

        setLoading(true);
        try {
            // Fetch stats for all services in parallel using admin endpoints
            const [partnershipRes, investmentRes, nriRes, siteVisitRes, vastuRes, legalRes, agentRes, farmRes, companyRes] = await Promise.allSettled([
                partnershipAdminService.getAllPartnerships(token),
                investmentAdminService.getAllInvestments(token),
                nriServiceAdminService.getAllNRIServices(token),
                siteVisitAdminService.getAllSiteVisits(token),
                vastuAdvisoryAdminService.getAllVastuAdvisories(token),
                legalAssistanceAdminService.getAllLegalAssistance(token),
                agentPartnerAdminService.getAllAgents(token),
                farmDevelopmentAdminService.getAllFarmProjects(token),
                companyPartnershipAdminService.getAllPartnerships(token)
            ]);

            // Calculate stats from responses
            const calculateStats = (result: any): ServiceStats => {
                if (result.status === 'fulfilled' && result.value.data) {
                    const items = result.value.data.data?.partnerships ||
                        result.value.data.data?.investments ||
                        result.value.data.data?.nriServices ||
                        result.value.data.data?.siteVisits ||
                        result.value.data.data?.advisories || // vastu uses 'advisories'
                        result.value.data.data?.requests || // legal uses 'requests'
                        result.value.data.data?.farmDevelopments || // farm uses 'farmDevelopments'
                        result.value.data.data?.companyPartnerships || // company partnership
                        result.value.data.data || // agent partner returns array directly
                        [];
                    return {
                        total: items.length,
                        pending: items.filter((i: any) => i.status === 'PENDING' || i.registrationStatus === 'PENDING').length,
                        inProgress: items.filter((i: any) => i.status === 'IN_PROGRESS').length,
                        completed: items.filter((i: any) => i.status === 'COMPLETED' || i.registrationStatus === 'APPROVED').length
                    };
                }
                return { total: 0, pending: 0, inProgress: 0, completed: 0 };
            };

            setStats({
                partnership: calculateStats(partnershipRes),
                investment: calculateStats(investmentRes),
                nriService: calculateStats(nriRes),
                siteVisit: calculateStats(siteVisitRes),
                vastuAdvisory: calculateStats(vastuRes),
                legalAssistance: calculateStats(legalRes),
                agentPartner: calculateStats(agentRes),
                farmDevelopment: calculateStats(farmRes),
                companyPartnership: calculateStats(companyRes)
            });
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRequests = async (serviceType: string) => {
        if (!token) return;

        setLoading(true);
        try {
            let response;
            switch (serviceType) {
                case 'partnership':
                    response = await partnershipAdminService.getAllPartnerships(token);
                    setRequests(response.data?.data?.partnerships || []);
                    break;
                case 'investment':
                    response = await investmentAdminService.getAllInvestments(token);
                    setRequests(response.data?.data?.investments || []);
                    break;
                case 'nriService':
                    response = await nriServiceAdminService.getAllNRIServices(token);
                    setRequests(response.data?.data?.nriServices || []);
                    break;
                case 'siteVisit':
                    response = await siteVisitAdminService.getAllSiteVisits(token);
                    setRequests(response.data?.data?.siteVisits || []);
                    break;
                case 'vastuAdvisory':
                    response = await vastuAdvisoryAdminService.getAllVastuAdvisories(token);
                    // Vastu API returns 'advisories' not 'vastuAdvisories'
                    setRequests(response.data?.data?.advisories || []);
                    break;
                case 'legalAssistance':
                    response = await legalAssistanceAdminService.getAllLegalAssistance(token);
                    setRequests(response.data?.data?.requests || []);
                    break;
                case 'agentPartner':
                    response = await agentPartnerAdminService.getAllAgents(token);
                    setRequests(response.data?.data || []);
                    break;
                case 'farmDevelopment':
                    response = await farmDevelopmentAdminService.getAllFarmProjects(token);
                    setRequests(response.data?.data?.farmDevelopments || []);
                    break;
                case 'companyPartnership':
                    response = await companyPartnershipAdminService.getAllPartnerships(token);
                    setRequests(response.data?.data?.companyPartnerships || []);
                    break;
            }
        } catch (error) {
            console.error('Failed to fetch requests:', error);
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const serviceCards = [
        {
            id: 'partnership',
            title: 'Partnership & Sole Selling',
            icon: <Handshake size={32} />,
            color: '#ff9800',
            stats: stats.partnership
        },
        {
            id: 'investment',
            title: 'Investment & JV',
            icon: <TrendingUp size={32} />,
            color: '#9c27b0',
            stats: stats.investment
        },
        {
            id: 'nriService',
            title: 'NRI Services',
            icon: <Plane size={32} />,
            color: '#2196f3',
            stats: stats.nriService
        },
        {
            id: 'siteVisit',
            title: 'Site Visit & Measurement',
            icon: <Ruler size={32} />,
            color: '#4caf50',
            stats: stats.siteVisit
        },
        {
            id: 'vastuAdvisory',
            title: 'Vastu & Advisory',
            icon: <Compass size={32} />,
            color: '#f44336',
            stats: stats.vastuAdvisory
        },
        {
            id: 'legalAssistance',
            title: 'Legal & Document Assistance',
            icon: <Scale size={32} />,
            color: '#673ab7',
            stats: stats.legalAssistance
        },
        {
            id: 'agentPartner',
            title: 'Agent / Local Partner',
            icon: <Users size={32} />,
            color: '#00bcd4',
            stats: stats.agentPartner
        },
        {
            id: 'farmDevelopment',
            title: 'Farm & Plot Development',
            icon: <Sprout size={32} />,
            color: '#8bc34a',
            stats: stats.farmDevelopment
        },
        {
            id: 'companyPartnership',
            title: 'Company Partnership',
            icon: <Building2 size={32} />,
            color: '#ff5722',
            stats: stats.companyPartnership
        }
    ];

    const getStatusBadge = (status: string) => {
        const badges: Record<string, { color: string; icon: JSX.Element }> = {
            PENDING: { color: '#ff9800', icon: <Clock size={14} /> },
            IN_PROGRESS: { color: '#2196f3', icon: <FileText size={14} /> },
            APPROVED: { color: '#4caf50', icon: <CheckCircle size={14} /> },
            COMPLETED: { color: '#4caf50', icon: <CheckCircle size={14} /> },
            REJECTED: { color: '#f44336', icon: <XCircle size={14} /> }
        };

        const badge = badges[status] || badges.PENDING;

        return (
            <span className="status-badge" style={{ background: badge.color }}>
                {badge.icon}
                {status.replace('_', ' ')}
            </span>
        );
    };

    const getTotalStats = () => {
        return {
            total: Object.values(stats).reduce((sum, s) => sum + s.total, 0),
            pending: Object.values(stats).reduce((sum, s) => sum + s.pending, 0),
            inProgress: Object.values(stats).reduce((sum, s) => sum + s.inProgress, 0),
            completed: Object.values(stats).reduce((sum, s) => sum + s.completed, 0)
        };
    };

    const totalStats = getTotalStats();

    const handleViewRequest = (request: any) => {
        setSelectedRequest(request);
        setShowModal(true);
    };

    const handleApprovalAction = (request: any, action: 'APPROVED' | 'REJECTED') => {
        setSelectedRequest(request);
        setApprovalAction(action);
        setRejectionReason('');
        setShowApprovalModal(true);
    };

    const submitApproval = async () => {
        if (!token || !selectedRequest) return;

        if (approvalAction === 'REJECTED' && !rejectionReason.trim()) {
            alert('Please provide a rejection reason');
            return;
        }

        setProcessing(true);
        try {
            const payload: any = {
                approvalStatus: approvalAction
            };

            if (approvalAction === 'REJECTED') {
                payload.rejectionReason = rejectionReason;
            } else {
                payload.visibility = 'MEDIUM';
            }

            let response;
            switch (activeTab) {
                case 'partnership':
                    response = await partnershipAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
                case 'investment':
                    response = await investmentAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
                case 'nriService':
                    response = await nriServiceAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
                case 'siteVisit':
                    response = await siteVisitAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
                case 'vastuAdvisory':
                    response = await vastuAdvisoryAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
                case 'legalAssistance':
                    response = await legalAssistanceAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
                case 'agentPartner':
                    // Agent partner uses different status field and endpoint
                    const agentPayload = {
                        status: approvalAction,
                        rejectionReason: approvalAction === 'REJECTED' ? rejectionReason : undefined,
                        adminNotes: approvalAction === 'APPROVED' ? 'Approved by admin' : undefined
                    };
                    response = await agentPartnerAdminService.updateAgentStatus(token, selectedRequest._id, agentPayload);
                    break;
                case 'farmDevelopment':
                    response = await farmDevelopmentAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
                case 'companyPartnership':
                    response = await companyPartnershipAdminService.updateApprovalStatus(token, selectedRequest._id, payload);
                    break;
            }

            if (response?.data?.success) {
                alert(`Request ${approvalAction.toLowerCase()} successfully!`);
                setShowApprovalModal(false);
                setSelectedRequest(null);
                fetchRequests(activeTab);
                fetchAllStats();
            }
        } catch (error: any) {
            console.error('Approval error:', error);
            alert(error.response?.data?.error || 'Failed to update approval status');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="comprehensive-admin-page">
            <div className="admin-header-section">
                <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>
                <h1>Comprehensive Services Management</h1>
                <p>Manage all property service requests</p>
            </div>

            {activeTab === 'overview' ? (
                <div className="overview-section">
                    {/* Summary Cards */}
                    <div className="summary-cards">
                        <div className="summary-card" style={{ borderLeft: '4px solid #667eea' }}>
                            <div className="summary-icon" style={{ background: 'rgba(102, 126, 234, 0.1)', color: '#667eea' }}>
                                <FileText size={24} />
                            </div>
                            <div className="summary-info">
                                <div className="summary-value">{totalStats.total}</div>
                                <div className="summary-label">Total Requests</div>
                            </div>
                        </div>
                        <div className="summary-card" style={{ borderLeft: '4px solid #ff9800' }}>
                            <div className="summary-icon" style={{ background: 'rgba(255, 152, 0, 0.1)', color: '#ff9800' }}>
                                <Clock size={24} />
                            </div>
                            <div className="summary-info">
                                <div className="summary-value">{totalStats.pending}</div>
                                <div className="summary-label">Pending</div>
                            </div>
                        </div>
                        <div className="summary-card" style={{ borderLeft: '4px solid #2196f3' }}>
                            <div className="summary-icon" style={{ background: 'rgba(33, 150, 243, 0.1)', color: '#2196f3' }}>
                                <FileText size={24} />
                            </div>
                            <div className="summary-info">
                                <div className="summary-value">{totalStats.inProgress}</div>
                                <div className="summary-label">In Progress</div>
                            </div>
                        </div>
                        <div className="summary-card" style={{ borderLeft: '4px solid #4caf50' }}>
                            <div className="summary-icon" style={{ background: 'rgba(76, 175, 80, 0.1)', color: '#4caf50' }}>
                                <CheckCircle size={24} />
                            </div>
                            <div className="summary-info">
                                <div className="summary-value">{totalStats.completed}</div>
                                <div className="summary-label">Completed</div>
                            </div>
                        </div>
                    </div>

                    {/* Service Cards */}
                    <div className="services-grid">
                        {serviceCards.map((service) => (
                            <div
                                key={service.id}
                                className="service-admin-card"
                                onClick={() => setActiveTab(service.id)}
                            >
                                <div className="service-card-header">
                                    <div className="service-icon" style={{ color: service.color }}>
                                        {service.icon}
                                    </div>
                                    <h3>{service.title}</h3>
                                </div>
                                <div className="service-stats-grid">
                                    <div className="stat-item">
                                        <div className="stat-value">{service.stats.total}</div>
                                        <div className="stat-label">Total</div>
                                    </div>
                                    <div className="stat-item">
                                        <div className="stat-value" style={{ color: '#ff9800' }}>{service.stats.pending}</div>
                                        <div className="stat-label">Pending</div>
                                    </div>
                                    <div className="stat-item">
                                        <div className="stat-value" style={{ color: '#2196f3' }}>{service.stats.inProgress}</div>
                                        <div className="stat-label">In Progress</div>
                                    </div>
                                    <div className="stat-item">
                                        <div className="stat-value" style={{ color: '#4caf50' }}>{service.stats.completed}</div>
                                        <div className="stat-label">Completed</div>
                                    </div>
                                </div>
                                <button className="view-details-btn" style={{ background: service.color }}>
                                    <Eye size={16} />
                                    View Details
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="requests-section">
                    <div className="requests-header">
                        <button className="back-to-overview" onClick={() => setActiveTab('overview')}>
                            <ArrowLeft size={18} />
                            Back to Overview
                        </button>
                        <h2>{serviceCards.find(s => s.id === activeTab)?.title} Requests</h2>
                    </div>

                    {loading ? (
                        <div className="loading-state">Loading requests...</div>
                    ) : requests.length === 0 ? (
                        <div className="empty-state">
                            <FileText size={48} />
                            <p>No requests found</p>
                        </div>
                    ) : (
                        <div className="requests-table-container">
                            <table className="requests-table">
                                <thead>
                                    <tr>
                                        <th>Case ID</th>
                                        <th>Customer</th>
                                        <th>Contact</th>
                                        <th>Status</th>
                                        <th>Created Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map((request) => (
                                        <tr key={request._id}>
                                            <td><strong>{request.caseId}</strong></td>
                                            <td>
                                                {activeTab === 'agentPartner' ? request.name :
                                                    activeTab === 'farmDevelopment' ? request.ownerDetails?.fullName :
                                                        activeTab === 'companyPartnership' ? request.contactPerson?.fullName :
                                                            request.ownerDetails?.fullName ||
                                                            request.investorDetails?.fullName ||
                                                            request.nriDetails?.fullName ||
                                                            request.customerDetails?.fullName ||
                                                            'N/A'}
                                            </td>
                                            <td>
                                                {activeTab === 'agentPartner' ? request.phone :
                                                    activeTab === 'farmDevelopment' ? request.ownerDetails?.contactNumber :
                                                        activeTab === 'companyPartnership' ? request.contactPerson?.contactNumber :
                                                            request.ownerDetails?.contactNumber ||
                                                            request.investorDetails?.contactNumber ||
                                                            request.nriDetails?.contactNumber ||
                                                            request.customerDetails?.contactNumber ||
                                                            'N/A'}
                                            </td>
                                            <td>{getStatusBadge(activeTab === 'agentPartner' ? request.registrationStatus : request.status)}</td>
                                            <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button
                                                        className="action-btn view-btn"
                                                        onClick={() => handleViewRequest(request)}
                                                    >
                                                        <Eye size={16} />
                                                        View
                                                    </button>
                                                    {request.status === 'PENDING' && (
                                                        <>
                                                            <button
                                                                className="action-btn approve-btn"
                                                                onClick={() => handleApprovalAction(request, 'APPROVED')}
                                                            >
                                                                <ThumbsUp size={16} />
                                                                Approve
                                                            </button>
                                                            <button
                                                                className="action-btn reject-btn"
                                                                onClick={() => handleApprovalAction(request, 'REJECTED')}
                                                            >
                                                                <ThumbsDown size={16} />
                                                                Reject
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Approval/Rejection Modal */}
            {showApprovalModal && (
                <div className="modal-overlay" onClick={() => setShowApprovalModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{approvalAction === 'APPROVED' ? 'Approve Request' : 'Reject Request'}</h3>
                            <button className="close-btn" onClick={() => setShowApprovalModal(false)}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Case ID:</strong> {selectedRequest?.caseId}</p>
                            <p><strong>Customer:</strong> {selectedRequest?.customerId?.fullName || 'N/A'}</p>

                            {approvalAction === 'REJECTED' && (
                                <div className="form-group">
                                    <label>Rejection Reason *</label>
                                    <textarea
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        placeholder="Please provide a reason for rejection..."
                                        rows={4}
                                        required
                                    />
                                </div>
                            )}

                            {approvalAction === 'APPROVED' && (
                                <div className="approval-note">
                                    <CheckCircle size={20} color="#4caf50" />
                                    <p>This request will be approved and moved to IN_PROGRESS status.</p>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowApprovalModal(false)}
                                disabled={processing}
                            >
                                Cancel
                            </button>
                            <button
                                className={approvalAction === 'APPROVED' ? 'btn-success' : 'btn-danger'}
                                onClick={submitApproval}
                                disabled={processing}
                            >
                                {processing ? 'Processing...' : approvalAction === 'APPROVED' ? 'Approve' : 'Reject'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* View Details Modal */}
            {showModal && selectedRequest && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Request Details - {selectedRequest.caseId}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="detail-section">
                                <h4>Status</h4>
                                {getStatusBadge(selectedRequest.status)}
                            </div>

                            <div className="detail-section">
                                <h4>Customer Information</h4>
                                <p><strong>Name:</strong> {selectedRequest.customerId?.fullName || 'N/A'}</p>
                                <p><strong>Email:</strong> {selectedRequest.customerId?.email || 'N/A'}</p>
                                <p><strong>Phone:</strong> {selectedRequest.customerId?.phoneNumber || 'N/A'}</p>
                            </div>

                            {selectedRequest.ownerDetails && (
                                <div className="detail-section">
                                    <h4>Owner Details</h4>
                                    <p><strong>Name:</strong> {selectedRequest.ownerDetails.fullName}</p>
                                    <p><strong>Contact:</strong> {selectedRequest.ownerDetails.contactNumber}</p>
                                    <p><strong>Email:</strong> {selectedRequest.ownerDetails.email}</p>
                                </div>
                            )}

                            {selectedRequest.investorDetails && (
                                <div className="detail-section">
                                    <h4>Investor Details</h4>
                                    <p><strong>Name:</strong> {selectedRequest.investorDetails.fullName}</p>
                                    <p><strong>Type:</strong> {selectedRequest.investorDetails.investorType}</p>
                                    <p><strong>Contact:</strong> {selectedRequest.investorDetails.contactNumber}</p>
                                </div>
                            )}

                            {selectedRequest.nriDetails && (
                                <div className="detail-section">
                                    <h4>NRI Details</h4>
                                    <p><strong>Name:</strong> {selectedRequest.nriDetails.fullName}</p>
                                    <p><strong>Country:</strong> {selectedRequest.nriDetails.currentCountry}</p>
                                    <p><strong>Contact:</strong> {selectedRequest.nriDetails.contactNumber}</p>
                                    <p><strong>WhatsApp:</strong> {selectedRequest.nriDetails.whatsappNumber}</p>
                                </div>
                            )}

                            {selectedRequest.customerDetails && (
                                <div className="detail-section">
                                    <h4>Customer Details</h4>
                                    <p><strong>Name:</strong> {selectedRequest.customerDetails.fullName}</p>
                                    <p><strong>Contact:</strong> {selectedRequest.customerDetails.contactNumber}</p>
                                    <p><strong>Email:</strong> {selectedRequest.customerDetails.email}</p>
                                    {selectedRequest.customerDetails.address && (
                                        <p><strong>Address:</strong> {selectedRequest.customerDetails.address}</p>
                                    )}
                                </div>
                            )}

                            {selectedRequest.legalServiceDetails && (
                                <div className="detail-section">
                                    <h4>Legal Service Details</h4>
                                    <p><strong>Service Type:</strong> {selectedRequest.serviceType?.replace('_', ' ')}</p>
                                    <p><strong>Description:</strong> {selectedRequest.legalServiceDetails.description}</p>
                                    <p><strong>Urgency:</strong> {selectedRequest.legalServiceDetails.urgency || 'MEDIUM'}</p>
                                    {selectedRequest.legalServiceDetails.estimatedBudget && (
                                        <p><strong>Budget:</strong> ₹{selectedRequest.legalServiceDetails.estimatedBudget}</p>
                                    )}
                                </div>
                            )}

                            {selectedRequest.propertyDetails && (
                                <div className="detail-section">
                                    <h4>Property Details</h4>
                                    <p><strong>Type:</strong> {selectedRequest.propertyDetails.propertyType}</p>
                                    <p><strong>Location:</strong> {selectedRequest.propertyDetails.location}</p>
                                    {selectedRequest.propertyDetails.area && (
                                        <p><strong>Area:</strong> {selectedRequest.propertyDetails.area} {selectedRequest.propertyDetails.areaUnit}</p>
                                    )}
                                </div>
                            )}

                            {selectedRequest.siteDetails && (
                                <div className="detail-section">
                                    <h4>Site Details</h4>
                                    <p><strong>Address:</strong> {selectedRequest.siteDetails.address}</p>
                                    <p><strong>City:</strong> {selectedRequest.siteDetails.city}</p>
                                    {selectedRequest.siteDetails.plotNumber && (
                                        <p><strong>Plot Number:</strong> {selectedRequest.siteDetails.plotNumber}</p>
                                    )}
                                </div>
                            )}

                            <div className="detail-section">
                                <h4>Dates</h4>
                                <p><strong>Created:</strong> {new Date(selectedRequest.createdAt).toLocaleString()}</p>
                                <p><strong>Last Updated:</strong> {new Date(selectedRequest.updatedAt).toLocaleString()}</p>
                            </div>

                            {selectedRequest.rejectionReason && (
                                <div className="detail-section rejection-reason">
                                    <h4>Rejection Reason</h4>
                                    <p>{selectedRequest.rejectionReason}</p>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            {selectedRequest.status === 'PENDING' && (
                                <>
                                    <button
                                        className="btn-success"
                                        onClick={() => {
                                            setShowModal(false);
                                            handleApprovalAction(selectedRequest, 'APPROVED');
                                        }}
                                    >
                                        <ThumbsUp size={16} />
                                        Approve
                                    </button>
                                    <button
                                        className="btn-danger"
                                        onClick={() => {
                                            setShowModal(false);
                                            handleApprovalAction(selectedRequest, 'REJECTED');
                                        }}
                                    >
                                        <ThumbsDown size={16} />
                                        Reject
                                    </button>
                                </>
                            )}
                            <button className="btn-secondary" onClick={() => setShowModal(false)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ComprehensiveServicesAdmin;
