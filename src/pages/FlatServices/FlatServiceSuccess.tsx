import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Home, FileText } from 'lucide-react';
import '../PlotServices/RequestSuccess.css';

const FlatServiceSuccess: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { caseId, serviceType } = location.state || {};

    if (!caseId) {
        navigate('/flat-services');
        return null;
    }

    return (
        <div className="success-page">
            <div className="success-container">
                <div className="success-icon">
                    <CheckCircle size={80} />
                </div>

                <h1>Request Submitted Successfully!</h1>
                <p className="success-message">
                    Your {serviceType} request has been received and is being processed.
                </p>

                <div className="case-id-box">
                    <span className="case-id-label">Your Request ID:</span>
                    <span className="case-id-value">{caseId}</span>
                </div>

                <div className="info-box">
                    <p>
                        Our team will review your request and contact you within 24-48 hours.
                        You can track the status of your request from your dashboard.
                    </p>
                </div>

                <div className="success-actions">
                    <button
                        className="btn-primary"
                        onClick={() => navigate('/customer-dashboard')}
                    >
                        <FileText size={20} />
                        View My Requests
                    </button>
                    <button
                        className="btn-secondary"
                        onClick={() => navigate('/flat-services')}
                    >
                        <Home size={20} />
                        Back to Flat Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FlatServiceSuccess;
