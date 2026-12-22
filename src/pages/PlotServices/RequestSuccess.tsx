import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowRight } from 'lucide-react';
import './RequestSuccess.css';

const RequestSuccess: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { caseId, service } = location.state || {};

    if (!caseId) {
        navigate('/plot-services');
        return null;
    }

    return (
        <div className="request-success-page">
            <div className="success-container">
                <div className="success-icon">
                    <CheckCircle size={80} />
                </div>
                <h1>Request Submitted Successfully!</h1>
                <p className="success-message">
                    Your {service} request has been received and is being processed.
                </p>

                <div className="case-id-box">
                    <span className="case-id-label">Case ID:</span>
                    <span className="case-id-value">{caseId}</span>
                </div>

                <p className="success-note">
                    You can track your request status in your dashboard. Our team will contact you shortly.
                </p>

                <div className="success-actions">
                    <button
                        onClick={() => navigate('/customer-dashboard')}
                        className="btn btn-primary"
                    >
                        View My Cases <ArrowRight size={20} />
                    </button>
                    <button
                        onClick={() => navigate('/plot-services')}
                        className="btn btn-secondary"
                    >
                        Submit Another Request
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RequestSuccess;
