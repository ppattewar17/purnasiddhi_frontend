import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './HomePage.css';

const HomePage: React.FC = () => {
    const { t } = useTranslation();

    const highlights = [
        'One-stop solution for all property needs',
        'Expert verification and legal assistance',
        'NRI-friendly services',
        'Investment and partnership opportunities'
    ];

    return (
        <div className="home-page">
            <section className="hero-section">
                <div className="hero-content">
                    <h1>{t('common.company_name')}</h1>
                    <p className="tagline">{t('common.tagline')}</p>
                    <p className="hero-description">
                        {t('home.hero_subtitle')}
                    </p>
                    <div className="hero-actions">
                        <Link to="/services" className="btn btn-primary">
                            {t('nav.services')} <ArrowRight size={20} />
                        </Link>
                        <Link to="/contact" className="btn btn-secondary">
                            {t('nav.contact')}
                        </Link>
                    </div>
                </div>
            </section>

            <section className="highlights-section">
                <div className="highlights-container">
                    <h2>{t('home.why_choose_us')}</h2>
                    <div className="highlights-grid">
                        {highlights.map((highlight, index) => (
                            <div key={index} className="highlight-item">
                                <CheckCircle className="highlight-icon" size={24} />
                                <span>{highlight}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="cta-content">
                    <h2>{t('home.get_started')}</h2>
                    <p>{t('home.hero_subtitle')}</p>
                    <Link to="/services" className="btn btn-primary">
                        {t('nav.services')} <ArrowRight size={20} />
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
