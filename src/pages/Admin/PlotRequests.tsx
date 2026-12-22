import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/adminService';
import DocumentViewer from '../../components/DocumentViewer/DocumentViewer';
import PhotoGallery from '../../components/PhotoGallery/PhotoGallery';
import {
    Eye,
    MapPin,
    User,
    Phone,
    Calendar,
    Filter,
    CheckCircle,
    XCircle,
    X,
    FileText,
    Pencil
} from 'lucide-react';
import EditRequestModal from './EditRequestModal';
import './PlotRequests.css';

interface Plot {
    _id: string;
    caseId: string;
    service: string;
    subService: string;
    approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
    visibility?: 'LOW' | 'MEDIUM' | 'HIGH';
    customerId: {
        _id: string;
        fullName: string;
        email: string;
        phoneNumber: string;
    };
    requestData: {
        fullName?: string;
        email?: string;
        phoneNumber?: string;
        location?: string;
        preferredLocation?: string;
        area?: string;
        city?: string;
        district?: string;
        preferredDistrict?: string;
        propertyType?: string;
        plotSize?: string;
        expectedPrice?: string;
        priceRange?: string;
        [key: string]: any;
    };
    uploadedDocuments?: Array<{
        filename: string;
        originalName: string;
        path: string;
        size: number;
        mimetype: string;
        uploadedAt: string;
        uploadedBy: string;
    }>;
    publicArea?: string;
    publicCity?: string;
    createdAt: string;
}

const PlotRequests: React.FC = () => {
    const { token } = useAuth();
    const [searchParams] = useSearchParams();
    const [plots, setPlots] = useState<Plot[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
    const [showApprovalModal, setShowApprovalModal] = useState(false);
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [selectedVisibility, setSelectedVisibility] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
    const [rejectionReason, setRejectionReason] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>(searchParams.get('status') || 'ALL');
    const [actionLoading, setActionLoading] = useState(false);
    const [editingPlot, setEditingPlot] = useState<Plot | null>(null);

    useEffect(() => {
        fetchPlots();
    }, [filterStatus]);

    const fetchPlots = async () => {
        if (!token) return;

        setLoading(true);
        try {
            const params: any = {};
            if (filterStatus !== 'ALL') {
                params.approvalStatus = filterStatus;
            }

            const response = await adminService.getAllPlots(token, params);
            if (response.success && response.data) {
                setPlots(response.data.cases || []);
            }
        } catch (error) {
            console.error('Failed to fetch plots:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        if (!selectedPlot || !token) return;

        setActionLoading(true);
        try {
            const response = await adminService.approvePlot(selectedPlot._id, selectedVisibility, token);
            if (response.success) {
                alert(`Plot approved with ${selectedVisibility} visibility!`);
                setShowApprovalModal(false);
                setSelectedPlot(null);
                fetchPlots();
            }
        } catch (error: any) {
            alert(error.error || 'Failed to approve plot');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedPlot || !token || !rejectionReason.trim()) {
            alert('Please provide a rejection reason');
            return;
        }

        setActionLoading(true);
        try {
            const response = await adminService.rejectPlot(selectedPlot._id, rejectionReason, token);
            if (response.success) {
                alert('Plot rejected successfully!');
                setShowRejectionModal(false);
                setSelectedPlot(null);
                setRejectionReason('');
                fetchPlots();
            }
        } catch (error: any) {
            alert(error.error || 'Failed to reject plot');
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusBadgeColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return '#ff9800';
            case 'APPROVED':
                return '#4caf50';
            case 'REJECTED':
                return '#f44336';
            default:
                return '#757575';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <>
            <div className="admin-header">
                <div>
                    <h1>Plot Requests</h1>
                    <p>Manage and review plot requests</p>
                </div>
            </div>

            <div className="admin-content">
                {/* Filter */}
                <div className="filter-section">
                    <Filter size={20} />
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="filter-select"
                    >
                        <option value="ALL">All Requests</option>
                        <option value="PENDING">Pending</option>
                        <option value="APPROVED">Approved</option>
                        <option value="REJECTED">Rejected</option>
                    </select>
                </div>

                {/* Plots List */}
                {loading ? (
                    <div className="loading-state">Loading plots...</div>
                ) : plots.length > 0 ? (
                    <div className="plots-list">
                        {plots.map((plot) => (
                            <div key={plot._id} className="plot-request-card">
                                <div
                                    className="status-badge"
                                    style={{ background: getStatusBadgeColor(plot.approvalStatus) }}
                                >
                                    {plot.approvalStatus}
                                </div>

                                <div className="plot-card-header">
                                    <div className="plot-card-header-left">
                                        <h3>{plot.caseId}</h3>
                                    </div>
                                </div>

                                <p className="plot-service">
                                    {plot.subService.replace(/_/g, ' ')}
                                    {plot.service === 'FLAT_SERVICES' && (plot.uploadedDocuments || []).some((d) => d.mimetype?.startsWith('image/')) && (
                                        <span className="plot-photo-count" title="Photos attached">
                                            {' '}· 📷 {(plot.uploadedDocuments || []).filter((d) => d.mimetype?.startsWith('image/')).length}
                                        </span>
                                    )}
                                </p>

                                <div className="plot-card-body">
                                    <div className="plot-info-grid">
                                        <div className="info-item">
                                            <MapPin size={16} />
                                            <span>{plot.requestData.location || plot.requestData.preferredLocation || plot.requestData.area || 'N/A'}</span>
                                        </div>
                                        <div className="info-item">
                                            <User size={16} />
                                            <span>{plot.customerId.fullName || plot.requestData.fullName || 'N/A'}</span>
                                        </div>
                                        <div className="info-item">
                                            <Phone size={16} />
                                            <span>{plot.customerId.phoneNumber || plot.requestData.phoneNumber || 'N/A'}</span>
                                        </div>
                                        {plot.requestData.plotSize && (
                                            <div className="info-item">
                                                <span>📐 {plot.requestData.plotSize}</span>
                                            </div>
                                        )}
                                        {(plot.requestData.expectedPrice || plot.requestData.priceRange) && (
                                            <div className="info-item">
                                                <span>💰 {plot.requestData.expectedPrice || plot.requestData.priceRange}</span>
                                            </div>
                                        )}
                                        <div className="info-item">
                                            <Calendar size={16} />
                                            <span>{formatDate(plot.createdAt)}</span>
                                        </div>
                                        {plot.visibility && (
                                            <div className="info-item">
                                                <span>Visibility: {plot.visibility}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="plot-card-actions">
                                    <button
                                        className="btn-view"
                                        onClick={() => setSelectedPlot(plot)}
                                    >
                                        <Eye size={16} />
                                        View Details
                                    </button>
                                    <button
                                        className="btn-edit"
                                        onClick={() => setEditingPlot(plot)}
                                    >
                                        <Pencil size={16} />
                                        Edit
                                    </button>
                                    {plot.approvalStatus === 'PENDING' && (
                                        <>
                                            <button
                                                className="btn-approve"
                                                onClick={() => {
                                                    setSelectedPlot(plot);
                                                    setShowApprovalModal(true);
                                                }}
                                            >
                                                <CheckCircle size={16} />
                                                Approve
                                            </button>
                                            <button
                                                className="btn-reject"
                                                onClick={() => {
                                                    setSelectedPlot(plot);
                                                    setShowRejectionModal(true);
                                                }}
                                            >
                                                <XCircle size={16} />
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <FileText size={64} />
                        <h3>No {filterStatus.toLowerCase()} requests found</h3>
                        <p>Check back later or try a different filter</p>
                    </div>
                )}
            </div>

            {/* Approval Modal */}
            {editingPlot && token && (
                <EditRequestModal
                    request={editingPlot}
                    token={token}
                    onClose={() => setEditingPlot(null)}
                    onSaved={(updated) => {
                        if (updated) {
                            // Show the saved values right away in the list and in an open details panel
                            setPlots((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
                            setSelectedPlot((prev) => (prev && prev._id === updated._id ? { ...prev, ...updated } : prev));
                        }
                        setEditingPlot(null);
                    }}
                />
            )}

            {showApprovalModal && selectedPlot && (
                <div className="modal-overlay" onClick={() => setShowApprovalModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Approve Plot Request</h2>
                        <p>Case ID: <strong>{selectedPlot.caseId}</strong></p>

                        <div className="visibility-selection">
                            <h3>Select Visibility Level:</h3>
                            <div className="visibility-options">
                                <label className={`visibility-option ${selectedVisibility === 'LOW' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="visibility"
                                        value="LOW"
                                        checked={selectedVisibility === 'LOW'}
                                        onChange={() => setSelectedVisibility('LOW')}
                                    />
                                    <div className="option-content">
                                        <strong>LOW</strong>
                                        <p>Show only area and city</p>
                                    </div>
                                </label>
                                <label className={`visibility-option ${selectedVisibility === 'MEDIUM' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="visibility"
                                        value="MEDIUM"
                                        checked={selectedVisibility === 'MEDIUM'}
                                        onChange={() => setSelectedVisibility('MEDIUM')}
                                    />
                                    <div className="option-content">
                                        <strong>MEDIUM</strong>
                                        <p>+ Property type, size, description</p>
                                    </div>
                                </label>
                                <label className={`visibility-option ${selectedVisibility === 'HIGH' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="visibility"
                                        value="HIGH"
                                        checked={selectedVisibility === 'HIGH'}
                                        onChange={() => setSelectedVisibility('HIGH')}
                                    />
                                    <div className="option-content">
                                        <strong>HIGH</strong>
                                        <p>+ Price, road access, documents</p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn-cancel"
                                onClick={() => setShowApprovalModal(false)}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-confirm"
                                onClick={handleApprove}
                                disabled={actionLoading}
                            >
                                {actionLoading ? 'Approving...' : 'Approve'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rejection Modal */}
            {showRejectionModal && selectedPlot && (
                <div className="modal-overlay" onClick={() => setShowRejectionModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Reject Plot Request</h2>
                        <p>Case ID: <strong>{selectedPlot.caseId}</strong></p>

                        <div className="form-group">
                            <label>Rejection Reason:</label>
                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Enter reason for rejection..."
                                rows={4}
                                required
                            />
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn-cancel"
                                onClick={() => {
                                    setShowRejectionModal(false);
                                    setRejectionReason('');
                                }}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-confirm btn-danger"
                                onClick={handleReject}
                                disabled={actionLoading}
                            >
                                {actionLoading ? 'Rejecting...' : 'Reject'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail View Modal */}
            {selectedPlot && !showApprovalModal && !showRejectionModal && (
                <div className="modal-overlay" onClick={() => setSelectedPlot(null)}>
                    <div className="modal-content detail-modal" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setSelectedPlot(null)}>
                            <X size={24} />
                        </button>

                        <h2>Plot Request Details</h2>

                        <div className="detail-section">
                            <h3>Case Information</h3>
                            <p><strong>Case ID:</strong> {selectedPlot.caseId}</p>
                            <p><strong>Service Type:</strong> {selectedPlot.service.replace(/_/g, ' ')}</p>
                            <p><strong>Sub Service:</strong> {selectedPlot.subService.replace(/_/g, ' ')}</p>
                            <p><strong>Status:</strong> <span style={{ color: getStatusBadgeColor(selectedPlot.approvalStatus) }}>{selectedPlot.approvalStatus}</span></p>
                            {selectedPlot.visibility && <p><strong>Visibility:</strong> {selectedPlot.visibility}</p>}
                            <p><strong>Submitted:</strong> {formatDate(selectedPlot.createdAt)}</p>
                        </div>

                        <div className="detail-section">
                            <h3>Contact Information</h3>
                            <p><strong>Name:</strong> {selectedPlot.customerId.fullName || selectedPlot.requestData.fullName || 'N/A'}</p>
                            <p><strong>Email:</strong> {selectedPlot.customerId.email || selectedPlot.requestData.email || 'N/A'}</p>
                            <p><strong>Phone:</strong> {selectedPlot.customerId.phoneNumber || selectedPlot.requestData.phoneNumber || 'N/A'}</p>
                        </div>

                        <div className="detail-section">
                            <h3>Property Details</h3>
                            {selectedPlot.requestData.location && <p><strong>Location:</strong> {selectedPlot.requestData.location}</p>}
                            {selectedPlot.requestData.preferredLocation && <p><strong>Preferred Location:</strong> {selectedPlot.requestData.preferredLocation}</p>}
                            {selectedPlot.requestData.area && <p><strong>Area:</strong> {selectedPlot.requestData.area}</p>}
                            {selectedPlot.requestData.city && <p><strong>City:</strong> {selectedPlot.requestData.city}</p>}
                            {selectedPlot.requestData.district && <p><strong>District:</strong> {selectedPlot.requestData.district}</p>}
                            {selectedPlot.requestData.preferredDistrict && <p><strong>Preferred District:</strong> {selectedPlot.requestData.preferredDistrict}</p>}
                            {selectedPlot.requestData.propertyType && <p><strong>Property Type:</strong> {selectedPlot.requestData.propertyType}</p>}
                            {selectedPlot.requestData.plotSize && <p><strong>Plot Size:</strong> {selectedPlot.requestData.plotSize}</p>}
                            {selectedPlot.requestData.expectedPrice && <p><strong>Expected Price:</strong> {selectedPlot.requestData.expectedPrice}</p>}
                            {selectedPlot.requestData.priceRange && <p><strong>Price Range:</strong> {selectedPlot.requestData.priceRange}</p>}
                            {selectedPlot.requestData.locality && <p><strong>Locality:</strong> {selectedPlot.requestData.locality}</p>}
                            {selectedPlot.requestData.bhkType && <p><strong>BHK Type:</strong> {selectedPlot.requestData.bhkType}</p>}
                            {selectedPlot.requestData.carpetArea && <p><strong>Carpet Area:</strong> {selectedPlot.requestData.carpetArea} sq.ft</p>}
                            {selectedPlot.requestData.floor && <p><strong>Floor:</strong> {selectedPlot.requestData.floor}</p>}
                            {selectedPlot.requestData.furnishingStatus && <p><strong>Furnishing:</strong> {selectedPlot.requestData.furnishingStatus}</p>}
                            {selectedPlot.requestData.parkingSpaces && <p><strong>Parking:</strong> {selectedPlot.requestData.parkingSpaces}</p>}
                            {selectedPlot.requestData.askingPrice && <p><strong>Asking Price:</strong> ₹{Number(selectedPlot.requestData.askingPrice).toLocaleString('en-IN')}</p>}
                            {selectedPlot.requestData.propertyDescription && <p><strong>Description:</strong> {selectedPlot.requestData.propertyDescription}</p>}
                        </div>

                        {(() => {
                            const docs = selectedPlot.uploadedDocuments || [];
                            const photos = selectedPlot.service === 'FLAT_SERVICES'
                                ? docs.filter((d) => d.mimetype?.startsWith('image/'))
                                : [];
                            const otherDocs = docs.filter((d) => !photos.includes(d));
                            return (
                                <>
                                    {photos.length > 0 && (
                                        <div className="detail-section">
                                            <PhotoGallery caseId={selectedPlot.caseId} photos={photos} title="Flat Photos" />
                                        </div>
                                    )}
                                    {otherDocs.length > 0 && (
                                        <div className="detail-section">
                                            <DocumentViewer caseId={selectedPlot.caseId} documents={otherDocs} />
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                    </div>
                </div>
            )
            }
        </>
    );
};

export default PlotRequests;
