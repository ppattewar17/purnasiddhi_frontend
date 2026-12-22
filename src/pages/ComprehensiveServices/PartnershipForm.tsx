import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ComprehensiveServices.css';

const PartnershipForm: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="comprehensive-service-page">
            <div className="service-hero">
                <h1>🤝 Partnership & Sole Selling</h1>
                <p>Property partnership and exclusive selling arrangements</p>
            </div>

            <div className="service-container">
                <div className="coming-soon-card">
                    <div className="coming-soon-icon">🚧</div>
                    <h2>Coming Soon</h2>
                    <p>We're building an amazing partnership service platform for you.</p>
                    <p className="feature-list">
                        <strong>Features include:</strong><br />
                        • Property owner onboarding<br />
                        • Exclusive selling mandates<br />
                        • Buyer coordination<br />
                        • Sale tracking<br />
                        • Commission management
                    </p>
                    <button onClick={() => navigate('/services')} className="back-btn">
                        ← Back to Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PartnershipForm;
