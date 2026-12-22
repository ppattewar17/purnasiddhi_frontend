import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Service } from '../../types/service';
import './ServiceCard.css';

interface ServiceCardProps {
    service: Service;
    onClick: () => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service, onClick }) => {
    return (
        <div className="service-card" onClick={onClick}>
            <span className="service-icon">{service.icon}</span>
            <h3>{service.name}</h3>
            <p>{service.description}</p>
            <div className="service-count">
                {service.subServices.length} {service.subServices.length === 1 ? 'Service' : 'Services'} Available
            </div>
            <button className="service-btn">
                View Services <ArrowRight size={18} />
            </button>
        </div>
    );
};

export default ServiceCard;
