import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ComprehensiveServices.css';

const NRIServiceForm: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="comprehensive-service-page">
            <div className="service-hero">
                <h1>✈️ NRI Property Services</h1>
                <p>Specialized services for Non-Resident Indians</p>
            </div>

            <div className="service-container">
                <div className="coming-soon-card">
                    <div className="coming-soon-icon">🚧</div>
                    <h2>Coming Soon</h2>
                    <p>We're building specialized NRI property management services for you.</p>
                    <p className="feature-list">
                        <strong>Features include:</strong><br />
                        • Property inspection & reporting<br />
                        • Purchase/sale assistance<br />
                        • Document collection<br />
                        • Tenant management<br />
                        • Construction monitoring<br />
                        • Periodic reports with photos/videos
                    </p>
                    <button onClick={() => navigate('/services')} className="back-btn">
                        ← Back to Services
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NRIServiceForm;
