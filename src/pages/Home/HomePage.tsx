import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    ArrowRight,
    LandPlot,
    Building,
    ShieldCheck,
    Plane,
    Scale,
    TrendingUp,
    Compass,
    Ruler,
    PhoneCall,
    ClipboardCheck,
    KeyRound,
    BadgeCheck,
    FileCheck2,
    Users,
    Handshake,
    MapPin,
    Home as HomeIcon
} from 'lucide-react';
import './HomePage.css';

const HomePage: React.FC = () => {
    const { t } = useTranslation();

    // Shortcuts in the hero card
    const quickActions = [
        { label: t('home.qa_buy_plot', 'Buy a plot'), path: '/plot-services/buy', icon: LandPlot },
        { label: t('home.qa_sell_plot', 'Sell a plot'), path: '/plot-services/sell', icon: MapPin },
        { label: t('home.qa_buy_flat', 'Buy a flat'), path: '/flat-services/new-purchase', icon: Building },
        { label: t('home.qa_rent_flat', 'Rent a flat'), path: '/flat-services/rent', icon: KeyRound },
        { label: t('home.qa_verify', 'Verify a property'), path: '/verification/new', icon: ShieldCheck },
        { label: t('home.qa_nri', 'NRI services'), path: '/nri-service', icon: Plane }
    ];

    const services = [
        { title: t('home.svc_plot', 'Plot Services'), text: t('home.svc_plot_text', 'Buy, sell, lease or give us sole selling rights for your plot.'), path: '/plot-services', icon: LandPlot, color: '#5a4fb0' },
        { title: t('home.svc_flat', 'Flat Services'), text: t('home.svc_flat_text', 'New, resale and ready-to-move flats, plus renting and selling.'), path: '/flat-services', icon: Building, color: '#5a4fb0' },
        { title: t('home.svc_verify', 'Property Verification'), text: t('home.svc_verify_text', 'Title and land-record checks before you pay a single rupee.'), path: '/verification/new', icon: ShieldCheck, color: '#5a4fb0' },
        { title: t('home.svc_legal', 'Legal & Documents'), text: t('home.svc_legal_text', '7/12, 8A, ferfar, title clearance and registration support.'), path: '/legal-assistance', icon: Scale, color: '#5a4fb0' },
        { title: t('home.svc_invest', 'Investment & JV'), text: t('home.svc_invest_text', 'Land, warehouse and joint-venture opportunities for investors.'), path: '/investment', icon: TrendingUp, color: '#5a4fb0' },
        { title: t('home.svc_nri', 'NRI Services'), text: t('home.svc_nri_text', 'We inspect, manage and report on your property while you are abroad.'), path: '/nri-service', icon: Plane, color: '#5a4fb0' },
        { title: t('home.svc_visit', 'Site Visit & Measurement'), text: t('home.svc_visit_text', 'On-site visits, boundary checks and measurement by our team.'), path: '/site-visit', icon: Ruler, color: '#5a4fb0' },
        { title: t('home.svc_vastu', 'Vastu & Advisory'), text: t('home.svc_vastu_text', 'Vastu consultation, market rates and investment advice.'), path: '/vastu-advisory', icon: Compass, color: '#5a4fb0' }
    ];

    const steps = [
        { title: t('home.step1', 'Tell us what you need'), text: t('home.step1_text', 'Pick a service and fill a short form. It takes about two minutes.'), icon: ClipboardCheck },
        { title: t('home.step2', 'We call you'), text: t('home.step2_text', 'Our team reviews your request and gets in touch to plan the next steps.'), icon: PhoneCall },
        { title: t('home.step3', 'We handle the rest'), text: t('home.step3_text', 'Visits, documents and paperwork are taken care of until the job is done.'), icon: HomeIcon }
    ];

    const reasons = [
        { title: t('home.why1', 'One-stop solution'), text: t('home.why1_text', 'Buying, selling, renting, legal work and verification in one place.'), icon: Handshake },
        { title: t('home.why2', 'Verified documents'), text: t('home.why2_text', 'Every listing is checked by our team before it goes live.'), icon: FileCheck2 },
        { title: t('home.why3', 'NRI-friendly'), text: t('home.why3_text', 'Manage your property in India from anywhere in the world.'), icon: Plane },
        { title: t('home.why4', 'Local experts'), text: t('home.why4_text', 'A team that knows the villages, talukas and land records of the area.'), icon: Users }
    ];

    return (
        <div className="hp">
            {/* Hero */}
            <section className="hp-hero">
                <div className="hp-hero-inner">
                    <div className="hp-hero-text">
                        <span className="hp-eyebrow">
                            <BadgeCheck size={16} />
                            {t('common.tagline')}
                        </span>
                        <h1>{t('home.hero_title')}</h1>
                        <p className="hp-hero-sub">
                            {t('home.hero_lead', 'Plots, flats, legal work and verification, handled by one trusted team. From the first search to the final registration.')}
                        </p>
                        <div className="hp-hero-actions">
                            <Link to="/services" className="hp-btn hp-btn-primary">
                                {t('home.explore_services', 'Explore services')} <ArrowRight size={18} />
                            </Link>
                            <Link to="/available-properties" className="hp-btn hp-btn-ghost">
                                {t('home.view_properties', 'View available properties')}
                            </Link>
                        </div>
                        <ul className="hp-trust">
                            <li><BadgeCheck size={16} /> {t('home.trust1', 'Checked listings')}</li>
                            <li><BadgeCheck size={16} /> {t('home.trust2', 'Help from search to registration')}</li>
                            <li><BadgeCheck size={16} /> {t('home.trust3', 'Marathi, Hindi & English')}</li>
                        </ul>
                    </div>

                    <div className="hp-quick">
                        <h2>{t('home.quick_title', 'What would you like to do?')}</h2>
                        <div className="hp-quick-grid">
                            {quickActions.map(({ label, path, icon: Icon }) => (
                                <Link key={path} to={path} className="hp-quick-item">
                                    <span className="hp-quick-icon"><Icon size={20} /></span>
                                    <span>{label}</span>
                                </Link>
                            ))}
                        </div>
                        <Link to="/services" className="hp-quick-all">
                            {t('home.all_services', 'See all services')} <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Services */}
            <section className="hp-section">
                <div className="hp-container">
                    <div className="hp-section-head">
                        <h2>{t('home.our_services')}</h2>
                        <p>{t('home.hero_subtitle')}</p>
                    </div>
                    <div className="hp-services">
                        {services.map(({ title, text, path, icon: Icon, color }) => (
                            <Link key={path} to={path} className="hp-service" style={{ '--svc': color } as React.CSSProperties}>
                                <span className="hp-service-icon"><Icon size={22} /></span>
                                <h3>{title}</h3>
                                <p>{text}</p>
                                <span className="hp-service-link">
                                    {t('home.learn_more', 'Get started')} <ArrowRight size={15} />
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="hp-section hp-section-alt">
                <div className="hp-container">
                    <div className="hp-section-head">
                        <h2>{t('home.how_it_works')}</h2>
                        <p>{t('home.how_sub', 'Three simple steps, and we stay with you the whole way.')}</p>
                    </div>
                    <div className="hp-steps">
                        {steps.map(({ title, text, icon: Icon }, i) => (
                            <div key={title} className="hp-step">
                                <span className="hp-step-num">{i + 1}</span>
                                <span className="hp-step-icon"><Icon size={24} /></span>
                                <h3>{title}</h3>
                                <p>{text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why choose us */}
            <section className="hp-section">
                <div className="hp-container">
                    <div className="hp-section-head">
                        <h2>{t('home.why_choose_us')}</h2>
                    </div>
                    <div className="hp-reasons">
                        {reasons.map(({ title, text, icon: Icon }) => (
                            <div key={title} className="hp-reason">
                                <span className="hp-reason-icon"><Icon size={22} /></span>
                                <div>
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call to action */}
            <section className="hp-cta-wrap">
                <div className="hp-cta">
                    <div>
                        <h2>{t('home.cta_title', 'Have a property question?')}</h2>
                        <p>{t('home.cta_text', 'Talk to our team. One call is all it takes.')}</p>
                    </div>
                    <div className="hp-cta-actions">
                        <Link to="/contact" className="hp-btn hp-btn-light">
                            <PhoneCall size={18} /> {t('nav.contact')}
                        </Link>
                        <Link to="/services" className="hp-btn hp-btn-outline-light">
                            {t('home.get_started')} <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
