import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ComprehensiveServices.css';

const VastuAdvisoryForm: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="comprehensive-service-page">
            <div className="service-hero">
                <h1>🧭 Vastu & Advisory Services</h1>
                <p>Vastu consultation and property advisory</p>
            </div>

            <div className="service-container">
                <div className="coming-soon-card">
                    <div className="coming-soon-icon">🚧</div>
                    <h2>Coming Soon</h2>
                    <p>We're building comprehensive Vastu and advisory services for you.</p>
                    <p className="feature-list">
                        <strong>Features include:</strong><br />
                        • Vastu consultation<br />
                        • Market analysis<br />
                        • Property analysis<br />
                        • Investment advisory<br />
                        • Construction guidance<br />
                        • Location recommendations
                    </p>
                    <button onClick={() => navigate('/services')} className="back-btn">
                        ← Back to Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VastuAdvisoryForm;
