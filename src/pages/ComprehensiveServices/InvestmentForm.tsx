import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ComprehensiveServices.css';

const InvestmentForm: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="comprehensive-service-page">
            <div className="service-hero">
                <h1>💼 Investment & Joint Venture</h1>
                <p>Investment opportunities and JV partnerships</p>
            </div>

            <div className="service-container">
                <div className="coming-soon-card">
                    <div className="coming-soon-icon">🚧</div>
                    <h2>Coming Soon</h2>
                    <p>We're building a comprehensive investment platform for you.</p>
                    <p className="feature-list">
                        <strong>Features include:</strong><br />
                        • Investment inquiry management<br />
                        • Project proposals<br />
                        • Due diligence tracking<br />
                        • Financial & legal reviews<br />
                        • Project progress monitoring
                    </p>
                    <button onClick={() => navigate('/services')} className="back-btn">
                        ← Back to Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InvestmentForm;
