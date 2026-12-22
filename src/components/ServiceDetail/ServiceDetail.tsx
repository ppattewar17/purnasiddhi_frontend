import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ChevronRight } from 'lucide-react';
import { Service } from '../../types/service';
import './ServiceDetail.css';

interface ServiceDetailProps {
    service: Service;
    onClose: () => void;
}

const ServiceDetail: React.FC<ServiceDetailProps> = ({ service, onClose }) => {
    const navigate = useNavigate();

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handleSubServiceClick = (subServiceName: string) => {
        // Navigate to Plot Services if clicking on Plot Services sub-services
        if (service.id === 'plot-services') {
            onClose();
            navigate('/plot-services');
            return;
        }

        // Navigate to Property Verification if clicking on Property Verification sub-services
        if (service.id === 'property-verification') {
            onClose();
            navigate('/verification/new');
            return;
        }

        // Navigate to Flat Services if clicking on Flat Services sub-services
        if (service.id === 'flat-services') {
            onClose();
            navigate('/flat-services');
            return;
        }

        // For other services, show coming soon message
        alert(`"${subServiceName}" - This will be connected to the service request form in the future.`);
    };

    return (
        <div className="service-detail-overlay" onClick={handleOverlayClick}>
            <div className="service-detail-modal">
                <div className="service-detail-header">
                    <div className="service-detail-title">
                        <span className="service-icon">{service.icon}</span>
                        <h2>{service.name}</h2>
                    </div>
                    <button className="close-btn" onClick={onClose} aria-label="Close">
                        <X size={24} />
                    </button>
                </div>

                <div className="service-detail-content">
                    <div className="sub-services-grid">
                        {service.subServices.map((subService) => (
                            <div
                                key={subService.id}
                                className="sub-service-card"
                                onClick={() => handleSubServiceClick(subService.name)}
                            >
                                <h3>
                                    {subService.name}
                                    <ChevronRight size={18} />
                                </h3>
                                {subService.description && <p>{subService.description}</p>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceDetail;
