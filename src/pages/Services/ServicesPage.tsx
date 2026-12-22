import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ServiceCard from '../../components/ServiceCard/ServiceCard';
import ServiceDetail from '../../components/ServiceDetail/ServiceDetail';
import { servicesData } from '../../data/servicesData';
import { Service } from '../../types/service';
import './ServicesPage.css';

const ServicesPage: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [selectedService, setSelectedService] = useState<Service | null>(null);

    const handleServiceClick = (service: Service) => {
        // Direct navigation for specific services
        if (service.id === 'plot-services') {
            navigate('/plot-services');
            return;
        }

        if (service.id === 'flat-services') {
            navigate('/flat-services');
            return;
        }

        if (service.id === 'property-verification') {
            navigate('/verification/new');
            return;
        }

        // New comprehensive services navigation
        if (service.id === 'company-partnership') {
            navigate('/company-partnership');
            return;
        }

        if (service.id === 'investment-partnership') {
            navigate('/investment');
            return;
        }

        if (service.id === 'nri-services') {
            navigate('/nri-service');
            return;
        }

        if (service.id === 'property-development') {
            navigate('/farm-development');
            return;
        }

        if (service.id === 'site-measurement') {
            navigate('/site-visit');
            return;
        }

        if (service.id === 'vastu-services') {
            navigate('/vastu-advisory');
            return;
        }

        if (service.id === 'legal-document') {
            navigate('/legal-assistance');
            return;
        }

        if (service.id === 'agent-partner') {
            navigate('/agent-partner');
            return;
        }

        // Show modal for other services
        setSelectedService(service);
    };

    return (
        <div className="services-page">
            <div className="services-hero">
                <h1>{t('home.our_services')}</h1>
                <p>{t('home.hero_subtitle')}</p>
            </div>

            <div className="services-container">
                <div className="services-grid">
                    {servicesData.map((service) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            onClick={() => handleServiceClick(service)}
                        />
                    ))}
                </div>
            </div>

            {selectedService && (
                <ServiceDetail
                    service={selectedService}
                    onClose={() => setSelectedService(null)}
                />
            )}
        </div>
    );
};

export default ServicesPage;
