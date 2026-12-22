import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ComprehensiveServices.css';

const SiteVisitForm: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="comprehensive-service-page">
            <div className="service-hero">
                <h1>📏 Site Visit & Measurement</h1>
                <p>Professional site inspection and measurement services</p>
            </div>

            <div className="service-container">
                <div className="coming-soon-card">
                    <div className="coming-soon-icon">🚧</div>
                    <h2>Coming Soon</h2>
                    <p>We're building professional site visit and measurement services for you.</p>
                    <p className="feature-list">
                        <strong>Features include:</strong><br />
                        • Property inspection<br />
                        • Private measurement<br />
                        • Field verification<br />
                        • Survey reports<br />
                        • Photography & video documentation<br />
                        • Team scheduling
                    </p>
                    <button onClick={() => navigate('/services')} className="back-btn">
                        ← Back to Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SiteVisitForm;
