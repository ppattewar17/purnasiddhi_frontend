import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, ShieldCheck, CheckCircle2 } from 'lucide-react';
import LanguageSelector from '../LanguageSelector';
import './AuthLayout.css';

export interface AuthFeature {
    icon: React.ElementType;
    title: string;
    text: string;
}

export interface AuthChip {
    icon: React.ElementType;
    label: string;
}

interface AuthLayoutProps {
    variant?: 'user' | 'admin';
    headline: string;
    sub: string;
    features: AuthFeature[];
    chips?: AuthChip[];
    wide?: boolean;
    children: React.ReactNode;
}

// Two-panel page used by sign in, create account and admin login.
// Left: animated purple brand panel. Right: the form.
const AuthLayout: React.FC<AuthLayoutProps> = ({ variant = 'user', headline, sub, features, chips = [], wide = false, children }) => {
    const { t } = useTranslation();
    const BrandIcon = variant === 'admin' ? ShieldCheck : Home;

    return (
        <div className={`au au-${variant}`}>
            <aside className="au-brand">
                <span className="au-blob au-blob-1" aria-hidden="true" />
                <span className="au-blob au-blob-2" aria-hidden="true" />
                <span className="au-blob au-blob-3" aria-hidden="true" />
                <span className="au-grid" aria-hidden="true" />

                <div className="au-brand-inner">
                    <Link to="/home" className="au-logo">
                        <span className="au-logo-mark"><BrandIcon size={22} /></span>
                        <span className="au-logo-text">
                            <strong>{t('common.company_name')}</strong>
                            <small>{t('common.tagline')}</small>
                        </span>
                    </Link>

                    <div className="au-brand-copy">
                        <h1>{headline}</h1>
                        <p>{sub}</p>

                        <ul className="au-features">
                            {features.map(({ icon: Icon, title, text }, i) => (
                                <li key={title} style={{ '--d': `${0.35 + i * 0.12}s` } as React.CSSProperties}>
                                    <span className="au-feature-icon"><Icon size={20} /></span>
                                    <span>
                                        <strong>{title}</strong>
                                        <small>{text}</small>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {chips.length > 0 && (
                        <div className="au-chips" aria-hidden="true">
                            {chips.map(({ icon: Icon, label }, i) => (
                                <span key={label} className={`au-chip au-chip-${i + 1}`}>
                                    <span className="au-chip-icon"><Icon size={15} /></span>
                                    {label}
                                    <CheckCircle2 size={15} className="au-chip-ok" />
                                </span>
                            ))}
                        </div>
                    )}

                    <p className="au-copy">© {new Date().getFullYear()} {t('common.company_name')}</p>
                </div>
            </aside>

            <main className="au-main">
                <div className="au-lang">
                    <LanguageSelector />
                </div>
                <div className={`au-panel${wide ? ' au-panel-wide' : ''}`}>{children}</div>
            </main>
        </div>
    );
};

export default AuthLayout;
