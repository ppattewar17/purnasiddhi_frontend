import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, TrendingUp, Key, Handshake } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './PlotServicesPage.css';

const PlotServicesPage: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const plotServices = [
        {
            id: 'buy-plot',
            name: t('plot.buy_plot'),
            description: t('plot.buy_plot'),
            icon: <Home size={48} />,
            path: '/plot-services/buy'
        },
        {
            id: 'sell-plot',
            name: t('plot.sell_plot'),
            description: t('plot.sell_plot'),
            icon: <TrendingUp size={48} />,
            path: '/plot-services/sell'
        },
        {
            id: 'lease-plot',
            name: t('plot.lease_plot'),
            description: t('plot.lease_plot'),
            icon: <Key size={48} />,
            path: '/plot-services/lease'
        },
        {
            id: 'sole-selling',
            name: t('plot.sole_selling'),
            description: t('plot.sole_selling'),
            icon: <Handshake size={48} />,
            path: '/plot-services/sole-selling'
        }
    ];

    return (
        <div className="plot-services-page">
            <div className="plot-services-hero">
                <h1>{t('plot.title')}</h1>
                <p>{t('services.plot_services')}</p>
            </div>

            <div className="plot-services-container">
                <div className="plot-services-grid">
                    {plotServices.map((service, index) => (
                        <div
                            key={service.id}
                            className="plot-service-card"
                            onClick={() => navigate(service.path)}
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="plot-service-icon">
                                {service.icon}
                            </div>
                            <h3>{service.name}</h3>
                            <p>{service.description}</p>
                            <button className="plot-service-btn">
                                {t('common.submit')}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PlotServicesPage;
