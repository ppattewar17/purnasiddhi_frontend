import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    ArrowRight,
    BadgeCheck,
    Building2,
    CheckCircle2,
    ClipboardList,
    Compass,
    Hammer,
    Handshake,
    Heart,
    Home as HomeIcon,
    Plane,
    PhoneCall,
    Shield,
    Target,
    TrendingUp,
    Users,
    Zap
} from 'lucide-react';
import '../../styles/site.css';
// Older shared styles: other pages still use some of these class names
import './AboutPage.css';
import './AboutView.css';

// Headline numbers. Please confirm these before going live.
const STATS = [
    { value: '10,000+', key: 'stat_customers', label: 'Happy customers' },
    { value: '2,500+', key: 'stat_listed', label: 'Properties listed' },
    { value: '1,000+', key: 'stat_deals', label: 'Successful transactions' },
    { value: '50+', key: 'stat_agents', label: 'Partner agents' }
];

const AboutPage: React.FC = () => {
    const { t } = useTranslation();

    const differentiators = [
        { icon: Shield, title: t('about.diff1', 'Complete transparency'), text: t('about.diff1_text', 'Every property detail, document and transaction is clear and checked. No hidden surprises.') },
        { icon: Zap, title: t('about.diff2', 'One-stop solution'), text: t('about.diff2_text', 'From property search to final registration, everything you need under one roof.') },
        { icon: Users, title: t('about.diff3', 'Expert team'), text: t('about.diff3_text', 'Experienced people in real estate, legal, finance and construction.') },
        { icon: TrendingUp, title: t('about.diff4', 'Growth focused'), text: t('about.diff4_text', 'We help you build wealth through smart property decisions, not just close deals.') },
        { icon: Heart, title: t('about.diff5', 'Customer first'), text: t('about.diff5_text', 'Your success is our success. Service shaped around your needs.') },
        { icon: Building2, title: t('about.diff6', 'Verified network'), text: t('about.diff6_text', 'A strong network of checked properties, developers and service providers.') }
    ];

    const ecosystem = [
        { icon: HomeIcon, color: '#5a4fb0', title: t('about.eco1', 'Property transactions'), items: [t('about.eco1_a', 'Plot services: buy, sell, rent, sole selling'), t('about.eco1_b', 'Flat services: new, resale, under construction'), t('about.eco1_c', 'Commercial properties'), t('about.eco1_d', 'Farmhouse and agricultural land')] },
        { icon: ClipboardList, color: '#5a4fb0', title: t('about.eco2', 'Documents & verification'), items: [t('about.eco2_a', '7/12 extract and 8A verification'), t('about.eco2_b', 'Property search reports'), t('about.eco2_c', 'Zone certificates and village maps'), t('about.eco2_d', 'Legal verification and title check'), t('about.eco2_e', 'Government measurement coordination')] },
        { icon: Handshake, color: '#5a4fb0', title: t('about.eco3', 'Investment & partnerships'), items: [t('about.eco3_a', 'Land owner partnerships'), t('about.eco3_b', 'Joint ventures (JV)'), t('about.eco3_c', 'Investment in development projects'), t('about.eco3_d', 'Company partnerships'), t('about.eco3_e', 'Sole selling agreements')] },
        { icon: Hammer, color: '#5a4fb0', title: t('about.eco4', 'Development services'), items: [t('about.eco4_a', 'Farmhouse construction'), t('about.eco4_b', 'Garden and landscaping'), t('about.eco4_c', 'Swimming pools and amenities'), t('about.eco4_d', 'Compound walls and gates'), t('about.eco4_e', 'Solar and infrastructure')] },
        { icon: Compass, color: '#5a4fb0', title: t('about.eco5', 'Legal & advisory'), items: [t('about.eco5_a', 'Legal documentation help'), t('about.eco5_b', 'Advocate review and coordination'), t('about.eco5_c', 'Vastu consultation'), t('about.eco5_d', 'Site visit and measurement'), t('about.eco5_e', 'Property management')] },
        { icon: Plane, color: '#5a4fb0', title: t('about.eco6', 'Specialised services'), items: [t('about.eco6_a', 'NRI property services'), t('about.eco6_b', 'Agent and local partner programme'), t('about.eco6_c', 'Property investment advice'), t('about.eco6_d', 'Custom requirements')] }
    ];

    const benefits = [
        { title: t('about.ben1', 'Fast and efficient'), text: t('about.ben1_text', 'Simple processes that save you time and cut delays.') },
        { title: t('about.ben2', 'Legally checked'), text: t('about.ben2_text', 'Properties and transactions are checked against the rules before they go ahead.') },
        { title: t('about.ben3', 'Value for money'), text: t('about.ben3_text', 'Fair pricing with no hidden charges.') },
        { title: t('about.ben4', 'Dedicated support'), text: t('about.ben4_text', 'A person who knows your case, with you at every step.') },
        { title: t('about.ben5', 'Digital first'), text: t('about.ben5_text', 'Track your requests online and get updates as things move.') }
    ];

    return (
        <div className="site ab">
            <section className="site-hero">
                <div className="site-hero-inner">
                    <span className="site-eyebrow">
                        <BadgeCheck size={16} />
                        {t('common.tagline')}
                    </span>
                    <h1>{t('about.title', 'About us')}</h1>
                    <p className="site-hero-sub">
                        {t('about.sub', 'Turning property plans into reality, with simple solutions and a firm commitment to doing things right.')}
                    </p>
                </div>
            </section>

            {/* Vision & mission */}
            <section className="site-section tight">
                <div className="site-container ab-vm">
                    <div className="site-card ab-vm-card">
                        <span className="site-icon solid"><Target size={22} /></span>
                        <h3>{t('about.vision', 'Our vision')}</h3>
                        <p>{t('about.vision_text', 'To be the most trusted and complete property service platform, changing how people buy, sell, invest in and manage property across India.')}</p>
                    </div>
                    <div className="site-card ab-vm-card">
                        <span className="site-icon solid"><Zap size={22} /></span>
                        <h3>{t('about.mission', 'Our mission')}</h3>
                        <p>{t('about.mission_text', 'To make real estate simple with clear, reliable, end-to-end property services, so every customer can decide with confidence.')}</p>
                    </div>
                </div>
            </section>

            {/* Who we are */}
            <section className="site-section site-section-alt">
                <div className="site-container ab-who">
                    <div className="ab-who-text">
                        <h2>{t('about.who', 'Who we are')}</h2>
                        <p>
                            <strong>{t('common.company_name')}</strong>{' '}
                            {t('about.who_p1', 'is a full-service property company that brings buyers, sellers, investors and developers together in one place.')}
                        </p>
                        <p>{t('about.who_p2', 'A property deal is more than a transaction. It is a life-changing decision. That is why we handle every part of it: buying and selling, verification, investment, NRI support, development, legal work and advice.')}</p>
                        <Link to="/services" className="site-btn site-btn-primary">
                            {t('home.explore_services', 'Explore services')} <ArrowRight size={18} />
                        </Link>
                    </div>
                    <div className="ab-stats">
                        {STATS.map((s) => (
                            <div key={s.key} className="ab-stat">
                                <span className="ab-stat-value">{s.value}</span>
                                <span className="ab-stat-label">{t(`about.${s.key}`, s.label)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* What makes us different */}
            <section className="site-section">
                <div className="site-container">
                    <div className="site-head">
                        <h2>{t('about.diff_title', 'What makes us different')}</h2>
                    </div>
                    <div className="ab-diff">
                        {differentiators.map(({ icon: Icon, title, text }) => (
                            <div key={title} className="site-card ab-diff-card">
                                <span className="site-icon"><Icon size={22} /></span>
                                <div>
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* What we do */}
            <section className="site-section site-section-alt">
                <div className="site-container">
                    <div className="site-head">
                        <h2>{t('about.eco_title', 'Everything we do')}</h2>
                        <p>{t('home.hero_subtitle')}</p>
                    </div>
                    <div className="ab-eco">
                        {ecosystem.map(({ icon: Icon, color, title, items }) => (
                            <div key={title} className="site-card ab-eco-card" style={{ '--tone': color } as React.CSSProperties}>
                                <div className="ab-eco-head">
                                    <span className="site-icon"><Icon size={20} /></span>
                                    <h3>{title}</h3>
                                </div>
                                <ul>
                                    {items.map((item) => (
                                        <li key={item}><CheckCircle2 size={16} /> {item}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our promise */}
            <section className="site-section">
                <div className="site-container">
                    <div className="site-head">
                        <h2>{t('about.promise_title', 'Our promise to you')}</h2>
                    </div>
                    <div className="ab-benefits">
                        {benefits.map(({ title, text }) => (
                            <div key={title} className="ab-benefit">
                                <CheckCircle2 size={22} />
                                <div>
                                    <h4>{title}</h4>
                                    <p>{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="site-cta-wrap">
                <div className="site-cta">
                    <div>
                        <h2>{t('about.cta_title', 'Ready to start your property journey?')}</h2>
                        <p>{t('about.cta_text', 'Tell us what you need and our team will take it from there.')}</p>
                    </div>
                    <div className="site-cta-actions">
                        <Link to="/services" className="site-btn site-btn-light">
                            {t('home.explore_services', 'Explore services')} <ArrowRight size={18} />
                        </Link>
                        <Link to="/contact" className="site-btn site-btn-outline-light">
                            <PhoneCall size={18} /> {t('nav.contact')}
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AboutPage;
