import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Home, TrendingUp, Hammer, DollarSign, FileText, Handshake, Key } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './FlatServicesPage.css';

const FlatServicesPage: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const flatServices = [
        {
            id: 'new-purchase',
            name: t('flat.new_purchase'),
            description: t('flat.new_purchase'),
            icon: <Building2 size={48} />,
            path: '/flat-services/new-purchase',
            suitableFor: 'Buyers'
        },
        {
            id: 'resale-purchase',
            name: t('flat.resale_purchase'),
            description: t('flat.resale_purchase'),
            icon: <Home size={48} />,
            path: '/flat-services/resale-purchase',
            suitableFor: 'Buyers'
        },
        {
            id: 'ready-to-move',
            name: t('services.buy'),
            description: t('services.buy'),
            icon: <Key size={48} />,
            path: '/flat-services/ready-to-move',
            suitableFor: 'Buyers'
        },
        {
            id: 'under-construction',
            name: t('services.development'),
            description: t('services.development'),
            icon: <Hammer size={48} />,
            path: '/flat-services/under-construction',
            suitableFor: 'Buyers & Investors'
        },
        {
            id: 'investment',
            name: t('services.investment'),
            description: t('services.investment'),
            icon: <DollarSign size={48} />,
            path: '/flat-services/investment',
            suitableFor: 'Investors'
        },
        {
            id: 'sale',
            name: t('flat.sell'),
            description: t('flat.sell'),
            icon: <TrendingUp size={48} />,
            path: '/flat-services/sale',
            suitableFor: 'Sellers'
        },
        {
            id: 'exclusive-sale',
            name: t('plot.sole_selling'),
            description: t('plot.sole_selling'),
            icon: <Handshake size={48} />,
            path: '/flat-services/exclusive-sale',
            suitableFor: 'Sellers'
        },
        {
            id: 'rent',
            name: t('flat.rent'),
            description: t('flat.rent'),
            icon: <FileText size={48} />,
            path: '/flat-services/rent',
            suitableFor: 'Tenants & Landlords'
        }
    ];

    return (
        <div className="flat-services-page">
            <div className="flat-services-hero">
                <h1>{t('flat.title')}</h1>
                <p>{t('services.flat_services')}</p>
            </div>

            <div className="flat-services-container">
                <div className="flat-services-grid">
                    {flatServices.map((service, index) => (
                        <div
                            key={service.id}
                            className="flat-service-card"
                            onClick={() => navigate(service.path)}
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="flat-service-icon">
                                {service.icon}
                            </div>
                            <h3>{service.name}</h3>
                            <p className="service-description">{service.description}</p>
                            <p className="suitable-for">
                                <span className="suitable-label">Suitable for:</span> {service.suitableFor}
                            </p>
                            <button className="flat-service-btn">
                                {t('common.submit')}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FlatServicesPage;
