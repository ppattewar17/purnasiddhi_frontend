import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ComprehensiveServices.css';

const FarmDevelopmentForm: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="comprehensive-service-page">
            <div className="service-hero">
                <h1>🏗️ Farm & Plot Development</h1>
                <p>Complete farmhouse and plot development services</p>
            </div>

            <div className="service-container">
                <div className="coming-soon-card">
                    <div className="coming-soon-icon">🚧</div>
                    <h2>Coming Soon</h2>
                    <p>We're building comprehensive farm development services for you.</p>
                    <p className="feature-list">
                        <strong>Features include:</strong><br />
                        • Farmhouse construction<br />
                        • Compound walls & gates<br />
                        • Garden & landscaping<br />
                        • Swimming pools<br />
                        • Internal roads<br />
                        • Plantation & irrigation<br />
                        • Lighting & water systems
                    </p>
                    <button onClick={() => navigate('/services')} className="back-btn">
                        ← Back to Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FarmDevelopmentForm;
