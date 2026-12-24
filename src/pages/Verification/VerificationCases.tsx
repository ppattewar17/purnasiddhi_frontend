import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { verificationService } from '../../services/verificationService';
import { FileText, Plus, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import './Verification.css';

interface VerificationCase {
    _id: string;
    caseId: string;
    propertyDetails: any;
    caseStatus: string;
    paymentStatus: string;
    searchPeriod: string;
    pricing: any;
    createdAt: string;
    rejectionReason?: string;
}

const VerificationCases: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const [cases, setCases] = useState<VerificationCase[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCases();
    }, []);

    const fetchCases = async () => {
        if (!token) return;

        try {
            setLoading(true);
            const response = await verificationService.getMyCases(token);

            if (response.success && response.data) {
                setCases(response.data.cases || []);
            }
        } catch (error) {
            console.error('Failed to fetch cases:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'DRAFT':
            case 'SUBMITTED':
            case 'PAYMENT_PENDING':
                return <Clock size={20} className="status-icon pending" />;
            case 'VERIFICATION_IN_PROGRESS':
            case 'PROFESSIONAL_REVIEW':
                return <AlertCircle size={20} className="status-icon in-progress" />;
            case 'DELIVERED':
            case 'REPORT_READY':
                return <CheckCircle size={20} className="status-icon completed" />;
            case 'REJECTED':
            case 'CANCELLED':
                return <XCircle size={20} className="status-icon cancelled" />;
            default:
                return <Clock size={20} className="status-icon" />;
        }
    };

    const formatStatus = (status: string) => {
        return status.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' ');
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="verification-cases-page">
            <div className="verification-container">
                <div className="page-header">
                    <div>
                        <h1>My Verification Requests</h1>
                        <p>Track and manage your property verification cases</p>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => navigate('/verification/new')}
                    >
                        <Plus size={20} />
                        New Verification Request
                    </button>
                </div>

                {loading ? (
                    <div className="loading-state">Loading your verification cases...</div>
                ) : cases.length > 0 ? (
                    <div className="cases-grid">
                        {cases.map((caseItem) => (
                            <div key={caseItem._id} className="case-card">
                                <div className="case-card-header">
                                    <div className="case-id">{caseItem.caseId}</div>
                                    <div className="case-status">
                                        {getStatusIcon(caseItem.caseStatus)}
                                        <span>{formatStatus(caseItem.caseStatus)}</span>
                                    </div>
                                </div>

                                <div className="case-card-body">
                                    <h3>{caseItem.propertyDetails.propertyTitle || 'Property Verification'}</h3>
                                    <p className="property-type">
                                        {formatStatus(caseItem.propertyDetails.propertyType)}
                                    </p>
                                    <p className="location">
                                        📍 {caseItem.propertyDetails.location.district}, {caseItem.propertyDetails.location.state}
                                    </p>
                                    <p className="search-period">
                                        🔍 {formatStatus(caseItem.searchPeriod)} search period
                                    </p>
                                    {caseItem.caseStatus === 'REJECTED' && caseItem.rejectionReason && (
                                        <p className="rejection-reason">Reason: {caseItem.rejectionReason}</p>
                                    )}
                                </div>

                                <div className="case-card-footer">
                                    <div className="payment-status">
                                        <span className={`payment-badge ${caseItem.paymentStatus.toLowerCase()}`}>
                                            {formatStatus(caseItem.paymentStatus)}
                                        </span>
                                    </div>
                                    <div className="case-date">
                                        Submitted: {formatDate(caseItem.createdAt)}
                                    </div>
                                </div>

                                <div className="case-card-price">
                                    ₹{caseItem.pricing.totalAmount.toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <FileText size={64} />
                        <h3>No Verification Requests Yet</h3>
                        <p>Submit your first property for professional verification and due diligence</p>
                        <button
                            className="btn btn-primary"
                            onClick={() => navigate('/verification/new')}
                        >
                            <Plus size={20} />
                            Create New Request
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerificationCases;
