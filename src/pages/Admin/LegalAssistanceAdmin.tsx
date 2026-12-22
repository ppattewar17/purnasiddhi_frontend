import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { legalAssistanceAdminService } from '../../services/legalAssistanceService';
import {
    Scale,
    FileText,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    ArrowLeft,
    ThumbsUp,
    ThumbsDown,
    X as CloseIcon,
    UserCheck,
    MessageSquare,
    Calendar,
    Filter,
    Download
} from 'lucide-react';
import './LegalAssistanceAdmin.css';

interface ServiceStats {
    total: number;
    pending: number;
    approved: number;
    inProgress: number;
    completed: number;
    rejected: number;
}

const LegalAssistanceAdmin: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<ServiceStats>({
        total: 0,
        pending: 0,
        approved: 0,
        inProgress: 0,
        completed: 0,
        rejected: 0
    });
    const [serviceBreakdown, setServiceBreakdown] = useState<any>({});
    const [requests, setRequests] = useState<any[]>([]);
    const [selectedRequest, setSelectedRequest] = useState<any>(null);
    const [showModal, setShowModal] = useState(false);
    const [showApprovalModal, setShowApprovalModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [approvalAction, setApprovalAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
    const [rejectionReason, setRejectionReason] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [statusRemarks, setStatusRemarks] = useState('');
    const [processing, setProcessing] = useState(false);
    const [filterStatus, setFilterStatus] = useState('');
    const [filterServiceType, setFilterServiceType] = useState('');

    useEffect(() => {
        fetchStats();
    }, []);

    useEffect(() => {
        if (activeTab === 'all-requests') {
            fetchRequests();
        }
    }, [activeTab, filterStatus, filterServiceType]);

    const fetchStats = async () => {
        if (!token) return;

        setLoading(true);
        try {
            const response = await legalAssistanceAdminService.getStats(token);
            if (response.data?.success) {
                setStats(response.data.data.statusStats);
                setServiceBreakdown(response.data.data.serviceBreakdown || {});
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRequests = async () => {
        if (!token) return;

        setLoading(true);
        try {
            const filters: any = {};
            if (filterStatus) filters.status = filterStatus;
            if (filterServiceType) filters.serviceType = filterServiceType;

            const response = await legalAssistanceAdminService.getAllRequests(token, filters);
            if (response.data?.success) {
                setRequests(response.data.data.requests || []);
            }
        } catch (error) {
            console.error('Failed to fetch requests:', error);
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const badges: Record<string, { color: string; icon: JSX.Element }> = {
            PENDING: { color: '#ff9800', icon: <Clock size={14} /> },
            APPROVED: { color: '#4caf50', icon: <CheckCircle size={14} /> },
            IN_PROGRESS: { color: '#2196f3', icon: <FileText size={14} /> },
            COMPLETED: { color: '#4caf50', icon: <CheckCircle size={14} /> },
            REJECTED: { color: '#f44336', icon: <XCircle size={14} /> },
            CANCELLED: { color: '#757575', icon: <XCircle size={14} /> }
        };

        const badge = badges[status] || badges.PENDING;

        return (
            <span className="status-badge" style={{ background: badge.color }}>
                {badge.icon}
                {status.replace('_', ' ')}
            </span>
        );
    };

    const getServiceTypeLabel = (type: string) => {
        const labels: Record<string, string> = {
            PROPERTY_DOCUMENTATION: 'Property Documentation',
            LEGAL_VERIFICATION: 'Legal Verification',
            AGREEMENT_DRAFTING: 'Agreement Drafting',
            TITLE_CLEARANCE: 'Title Clearance',
            MUTATION_ASSISTANCE: 'Mutation Assistance',
            REGISTRATION_ASSISTANCE: 'Registration Assistance',
            LEGAL_CONSULTATION: 'Legal Consultation',
            DISPUTE_RESOLUTION: 'Dispute Resolution'
        };
        return labels[type] || type;
    };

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

    const handleStatusChange = (request: any) => {
        setSelectedRequest(request);
        setNewStatus('');
        setStatusRemarks('');
        setShowStatusModal(true);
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

            const response = await legalAssistanceAdminService.updateApprovalStatus(
                token,
                selectedRequest._id,
                payload
            );

            if (response?.data?.success) {
                alert(`Request ${approvalAction.toLowerCase()} successfully!`);
                setShowApprovalModal(false);
                setSelectedRequest(null);
                fetchRequests();
                fetchStats();
            }
        } catch (error: any) {
            console.error('Approval error:', error);
            alert(error.response?.data?.error || 'Failed to update approval status');
        } finally {
            setProcessing(false);
        }
    };

    const submitStatusUpdate = async () => {
        if (!token || !selectedRequest || !newStatus) return;

        setProcessing(true);
        try {
            const payload: any = { status: newStatus };
            if (statusRemarks) payload.remarks = statusRemarks;

            const response = await legalAssistanceAdminService.updateStatus(
                token,
                selectedRequest._id,
                payload
            );

            if (response?.data?.success) {
                alert('Status updated successfully!');
                setShowStatusModal(false);
                setSelectedRequest(null);
                fetchRequests();
                fetchStats();
            }
        } catch (error: any) {
            console.error('Status update error:', error);
            alert(error.response?.data?.error || 'Failed to update status');
        } finally {
            setProcessing(false);
        }
    };

    const serviceTypeOptions = [
        { value: 'PROPERTY_DOCUMENTATION', label: 'Property Documentation' },
        { value: 'LEGAL_VERIFICATION', label: 'Legal Verification' },
        { value: 'AGREEMENT_DRAFTING', label: 'Agreement Drafting' },
        { value: 'TITLE_CLEARANCE', label: 'Title Clearance' },
        { value: 'MUTATION_ASSISTANCE', label: 'Mutation Assistance' },
        { value: 'REGISTRATION_ASSISTANCE', label: 'Registration Assistance' },
        { value: 'LEGAL_CONSULTATION', label: 'Legal Consultation' },
        { value: 'DISPUTE_RESOLUTION', label: 'Dispute Resolution' }
    ];

    return (
        <div className="legal-admin-page">
            <div className="admin-header-section">
                <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>
                <h1>
                    <Scale size={28} />
                    Legal & Document Assistance Management
                </h1>
                <p>Manage all legal and document assistance requests</p>
            </div>

            <div className="tabs-container">
                <button
                    className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    Overview
                </button>
                <button
                    className={`tab-btn ${activeTab === 'all-requests' ? 'active' : ''}`}
                    onClick={() => setActiveTab('all-requests')}
                >
                    All Requests
                </button>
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
                                <div className="summary-value">{stats.total}</div>
                                <div className="summary-label">Total Requests</div>
                            </div>
                        </div>
                        <div className="summary-card" style={{ borderLeft: '4px solid #ff9800' }}>
                            <div className="summary-icon" style={{ background: 'rgba(255, 152, 0, 0.1)', color: '#ff9800' }}>
                                <Clock size={24} />
                            </div>
                            <div className="summary-info">
                                <div className="summary-value">{stats.pending}</div>
                                <div className="summary-label">Pending</div>
                            </div>
                        </div>
                        <div className="summary-card" style={{ borderLeft: '4px solid #2196f3' }}>
                            <div className="summary-icon" style={{ background: 'rgba(33, 150, 243, 0.1)', color: '#2196f3' }}>
                                <FileText size={24} />
                            </div>
                            <div className="summary-info">
                                <div className="summary-value">{stats.inProgress}</div>
                                <div className="summary-label">In Progress</div>
                            </div>
                        </div>
                        <div className="summary-card" style={{ borderLeft: '4px solid #4caf50' }}>
                            <div className="summary-icon" style={{ background: 'rgba(76, 175, 80, 0.1)', color: '#4caf50' }}>
                                <CheckCircle size={24} />
                            </div>
                            <div className="summary-info">
                                <div className="summary-value">{stats.completed}</div>
                                <div className="summary-label">Completed</div>
                            </div>
                        </div>
                    </div>

                    {/* Service Type Breakdown */}
                    <div className="service-breakdown-section">
                        <h3>Service Type Breakdown</h3>
                        <div className="service-breakdown-grid">
                            {Object.entries(serviceBreakdown).map(([type, count]: [string, any]) => (
                                <div key={type} className="breakdown-card">
                                    <div className="breakdown-label">{getServiceTypeLabel(type)}</div>
                                    <div className="breakdown-value">{count}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="quick-actions-section">
                        <h3>Quick Actions</h3>
                        <div className="action-buttons">
                            <button
                                className="action-btn primary"
                                onClick={() => {
                                    setFilterStatus('PENDING');
                                    setActiveTab('all-requests');
                                }}
                            >
                                <Clock size={18} />
                                View Pending Requests
                            </button>
                            <button
                                className="action-btn secondary"
                                onClick={() => {
                                    setFilterStatus('');
                                    setActiveTab('all-requests');
                                }}
                            >
                                <FileText size={18} />
                                View All Requests
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="requests-section">
                    {/* Filters */}
                    <div className="filters-section">
                        <div className="filter-group">
                            <Filter size={18} />
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="filter-select"
                            >
                                <option value="">All Status</option>
                                <option value="PENDING">Pending</option>
                                <option value="APPROVED">Approved</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="REJECTED">Rejected</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <select
                                value={filterServiceType}
                                onChange={(e) => setFilterServiceType(e.target.value)}
                                className="filter-select"
                            >
                                <option value="">All Service Types</option>
                                {serviceTypeOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                        <button className="clear-filters-btn" onClick={() => {
                            setFilterStatus('');
                            setFilterServiceType('');
                        }}>
                            Clear Filters
                        </button>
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
                                        <th>Service Type</th>
                                        <th>Customer</th>
                                        <th>Contact</th>
                                        <th>Status</th>
                                        <th>Urgency</th>
                                        <th>Created Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map((request) => (
                                        <tr key={request._id}>
                                            <td><strong>{request.caseId}</strong></td>
                                            <td>{getServiceTypeLabel(request.serviceType)}</td>
                                            <td>{request.customerDetails?.fullName || 'N/A'}</td>
                                            <td>{request.customerDetails?.contactNumber || 'N/A'}</td>
                                            <td>{getStatusBadge(request.status)}</td>
                                            <td>
                                                <span className={`urgency-badge ${request.legalServiceDetails?.urgency?.toLowerCase()}`}>
                                                    {request.legalServiceDetails?.urgency || 'MEDIUM'}
                                                </span>
                                            </td>
                                            <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className="action-buttons-cell">
                                                    <button
                                                        className="action-btn-sm view-btn"
                                                        onClick={() => handleViewRequest(request)}
                                                        title="View Details"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    {request.approvalStatus === 'PENDING' && (
                                                        <>
                                                            <button
                                                                className="action-btn-sm approve-btn"
                                                                onClick={() => handleApprovalAction(request, 'APPROVED')}
                                                                title="Approve"
                                                            >
                                                                <ThumbsUp size={16} />
                                                            </button>
                                                            <button
                                                                className="action-btn-sm reject-btn"
                                                                onClick={() => handleApprovalAction(request, 'REJECTED')}
                                                                title="Reject"
                                                            >
                                                                <ThumbsDown size={16} />
                                                            </button>
                                                        </>
                                                    )}
                                                    {request.status !== 'COMPLETED' && request.status !== 'REJECTED' && (
                                                        <button
                                                            className="action-btn-sm status-btn"
                                                            onClick={() => handleStatusChange(request)}
                                                            title="Update Status"
                                                        >
                                                            <FileText size={16} />
                                                        </button>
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
            {showApprovalModal && selectedRequest && (
                <div className="modal-overlay" onClick={() => setShowApprovalModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{approvalAction === 'APPROVED' ? 'Approve Request' : 'Reject Request'}</h3>
                            <button className="close-btn" onClick={() => setShowApprovalModal(false)}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Case ID:</strong> {selectedRequest.caseId}</p>
                            <p><strong>Service Type:</strong> {getServiceTypeLabel(selectedRequest.serviceType)}</p>
                            <p><strong>Customer:</strong> {selectedRequest.customerDetails?.fullName || 'N/A'}</p>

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

            {/* Status Update Modal */}
            {showStatusModal && selectedRequest && (
                <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Update Status</h3>
                            <button className="close-btn" onClick={() => setShowStatusModal(false)}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Case ID:</strong> {selectedRequest.caseId}</p>
                            <p><strong>Current Status:</strong> {getStatusBadge(selectedRequest.status)}</p>

                            <div className="form-group">
                                <label>New Status *</label>
                                <select
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                    required
                                >
                                    <option value="">Select Status</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Remarks (Optional)</label>
                                <textarea
                                    value={statusRemarks}
                                    onChange={(e) => setStatusRemarks(e.target.value)}
                                    placeholder="Add any notes or remarks..."
                                    rows={3}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowStatusModal(false)}
                                disabled={processing}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-primary"
                                onClick={submitStatusUpdate}
                                disabled={processing || !newStatus}
                            >
                                {processing ? 'Updating...' : 'Update Status'}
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
                                <h4>Status Information</h4>
                                <p><strong>Status:</strong> {getStatusBadge(selectedRequest.status)}</p>
                                <p><strong>Approval Status:</strong> {getStatusBadge(selectedRequest.approvalStatus)}</p>
                                <p><strong>Service Type:</strong> {getServiceTypeLabel(selectedRequest.serviceType)}</p>
                            </div>

                            <div className="detail-section">
                                <h4>Customer Information</h4>
                                <p><strong>Name:</strong> {selectedRequest.customerDetails?.fullName || 'N/A'}</p>
                                <p><strong>Email:</strong> {selectedRequest.customerDetails?.email || 'N/A'}</p>
                                <p><strong>Contact:</strong> {selectedRequest.customerDetails?.contactNumber || 'N/A'}</p>
                                <p><strong>Address:</strong> {selectedRequest.customerDetails?.address || 'N/A'}</p>
                                {selectedRequest.customerDetails?.alternateContact && (
                                    <p><strong>Alternate Contact:</strong> {selectedRequest.customerDetails.alternateContact}</p>
                                )}
                            </div>

                            <div className="detail-section">
                                <h4>Property Details</h4>
                                <p><strong>Type:</strong> {selectedRequest.propertyDetails?.propertyType || 'N/A'}</p>
                                <p><strong>Location:</strong> {selectedRequest.propertyDetails?.location || 'N/A'}</p>
                                {selectedRequest.propertyDetails?.area && (
                                    <p><strong>Area:</strong> {selectedRequest.propertyDetails.area} {selectedRequest.propertyDetails.areaUnit}</p>
                                )}
                                <p><strong>City/Town/Village:</strong> {selectedRequest.propertyDetails?.cityTownVillage || 'N/A'}</p>
                                <p><strong>District:</strong> {selectedRequest.propertyDetails?.district || 'N/A'}</p>
                                <p><strong>State:</strong> {selectedRequest.propertyDetails?.state || 'N/A'}</p>
                            </div>

                            <div className="detail-section">
                                <h4>Legal Service Details</h4>
                                <p><strong>Description:</strong> {selectedRequest.legalServiceDetails?.description || 'N/A'}</p>
                                <p><strong>Urgency:</strong> <span className={`urgency-badge ${selectedRequest.legalServiceDetails?.urgency?.toLowerCase()}`}>
                                    {selectedRequest.legalServiceDetails?.urgency || 'MEDIUM'}
                                </span></p>
                                {selectedRequest.legalServiceDetails?.estimatedBudget && (
                                    <p><strong>Estimated Budget:</strong> ₹{selectedRequest.legalServiceDetails.estimatedBudget}</p>
                                )}
                                {selectedRequest.legalServiceDetails?.specificRequirements && (
                                    <p><strong>Requirements:</strong> {selectedRequest.legalServiceDetails.specificRequirements}</p>
                                )}
                                {selectedRequest.legalServiceDetails?.additionalNotes && (
                                    <p><strong>Additional Notes:</strong> {selectedRequest.legalServiceDetails.additionalNotes}</p>
                                )}
                            </div>

                            {selectedRequest.documents && selectedRequest.documents.length > 0 && (
                                <div className="detail-section">
                                    <h4>Documents</h4>
                                    <div className="documents-list">
                                        {selectedRequest.documents.map((doc: any, index: number) => (
                                            <div key={index} className="document-item">
                                                <FileText size={16} />
                                                <span>{doc.name}</span>
                                                {doc.url && (
                                                    <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                                        <Download size={14} />
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedRequest.rejectionReason && (
                                <div className="detail-section rejection-section">
                                    <h4>Rejection Reason</h4>
                                    <p>{selectedRequest.rejectionReason}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LegalAssistanceAdmin;
