import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    ArrowRight,
    LandPlot,
    Building,
    ShieldCheck,
    Building2,
    TrendingUp,
    Plane,
    Sprout,
    Compass,
    Ruler,
    Scale,
    Users,
    Lightbulb,
    Sparkles
} from 'lucide-react';
import { servicesData } from '../../data/servicesData';
import '../../styles/site.css';
// Older shared styles: other pages still use some of these class names
import './ServicesPage.css';
import './ServicesView.css';

type Category = 'all' | 'property' | 'verify' | 'partner' | 'more';

// Where each service card goes, its icon and group
const SERVICE_META: Record<string, { path: string; icon: React.ElementType; category: Exclude<Category, 'all'> }> = {
    'plot-services': { path: '/plot-services', icon: LandPlot, category: 'property' },
    'flat-services': { path: '/flat-services', icon: Building, category: 'property' },
    'property-verification': { path: '/verification/new', icon: ShieldCheck, category: 'verify' },
    'legal-document': { path: '/legal-assistance', icon: Scale, category: 'verify' },
    'site-measurement': { path: '/site-visit', icon: Ruler, category: 'verify' },
    'company-partnership': { path: '/company-partnership', icon: Building2, category: 'partner' },
    'investment-partnership': { path: '/investment', icon: TrendingUp, category: 'partner' },
    'agent-partner': { path: '/agent-partner', icon: Users, category: 'partner' },
    'nri-services': { path: '/nri-service', icon: Plane, category: 'more' },
    'property-development': { path: '/farm-development', icon: Sprout, category: 'more' },
    'vastu-services': { path: '/vastu-advisory', icon: Compass, category: 'more' },
    // No form for custom needs yet: send people to the contact page
    'other-requirements': { path: '/contact', icon: Lightbulb, category: 'more' }
};

const MAX_CHIPS = 4;

const ServicesPage: React.FC = () => {
    const { t } = useTranslation();
    const [category, setCategory] = useState<Category>('all');

    const tabs: { id: Category; label: string }[] = [
        { id: 'all', label: t('services_page.tab_all', 'All services') },
        { id: 'property', label: t('services_page.tab_property', 'Plots & flats') },
        { id: 'verify', label: t('services_page.tab_verify', 'Verification & legal') },
        { id: 'partner', label: t('services_page.tab_partner', 'Investment & partners') },
        { id: 'more', label: t('services_page.tab_more', 'NRI, development & advice') }
    ];

    const countOf = (id: Category) =>
        id === 'all' ? servicesData.length : servicesData.filter((s) => SERVICE_META[s.id]?.category === id).length;

    // Cards fade up as they scroll into view (re-run when the tab changes)
    const gridRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const cards = gridRef.current ? Array.from(gridRef.current.querySelectorAll<HTMLElement>('.sv-card')) : [];
        if (!('IntersectionObserver' in window)) {
            cards.forEach((c) => c.classList.add('is-in'));
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-in');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );
        cards.forEach((c) => observer.observe(c));
        return () => observer.disconnect();
    }, [category]);

    const visible = useMemo(
        () => servicesData.filter((s) => category === 'all' || SERVICE_META[s.id]?.category === category),
        [category]
    );

    return (
        <div className="site sv">
            <section className="site-hero">
                <div className="site-hero-inner">
                    <span className="site-eyebrow">
                        <Sparkles size={16} />
                        {t('services_page.eyebrow', '12 services, one team')}
                    </span>
                    <h1>{t('home.our_services')}</h1>
                    <p className="site-hero-sub">
                        {t('services_page.sub', 'Pick what you need. Each service opens a short form, and our team calls you back.')}
                    </p>
                </div>
            </section>

            <section className="site-section tight">
                <div className="site-container">
                    <div className="sv-tabs">
                        <div className="site-tabs" role="tablist">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    role="tab"
                                    aria-selected={category === tab.id}
                                    className={`site-tab${category === tab.id ? ' active' : ''}`}
                                    onClick={() => setCategory(tab.id)}
                                >
                                    {tab.label}
                                    <span className="sv-tab-count">{countOf(tab.id)}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="sv-grid" ref={gridRef} key={category}>
                        {visible.map((service, index) => {
                            const meta = SERVICE_META[service.id] || { path: '/contact', icon: Lightbulb };
                            const Icon = meta.icon;
                            const extra = service.subServices.length - MAX_CHIPS;
                            return (
                                <Link
                                    key={service.id}
                                    to={meta.path}
                                    className="sv-card"
                                    style={{ '--i': index % 3 } as React.CSSProperties}
                                >
                                    <div className="sv-card-top">
                                        <span className="sv-icon"><Icon size={24} /></span>
                                        <span className="sv-count">
                                            {t('services_page.options', '{{count}} options', { count: service.subServices.length })}
                                        </span>
                                    </div>
                                    <h3>{t(`svc.${service.id}.name`, service.name)}</h3>
                                    <p>{t(`svc.${service.id}.desc`, service.description)}</p>
                                    <div className="sv-chips">
                                        {service.subServices.slice(0, MAX_CHIPS).map((sub) => (
                                            <span key={sub.id} className="site-chip">{t(`sub.${sub.id}`, sub.name)}</span>
                                        ))}
                                        {extra > 0 && (
                                            <span className="site-chip sv-more">
                                                {t('services_page.more', '+{{count}} more', { count: extra })}
                                            </span>
                                        )}
                                    </div>
                                    <span className="sv-go">
                                        {service.id === 'other-requirements'
                                            ? t('services_page.tell_us', 'Tell us what you need')
                                            : t('home.learn_more', 'Get started')}
                                        <span className="sv-go-arrow"><ArrowRight size={16} /></span>
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ServicesPage;
