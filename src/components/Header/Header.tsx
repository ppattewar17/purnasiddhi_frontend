import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, ChevronDown, LayoutDashboard, ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import LanguageSelector from '../LanguageSelector/LanguageSelector';
import './Header.css';

const Header: React.FC = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, user, logout } = useAuth();
    const { t } = useTranslation();

    const navItems = [
        { label: t('nav.home'), path: '/home' },
        { label: t('nav.available_properties', 'Available Properties'), path: '/available-properties' },
        { label: t('nav.services'), path: '/services' },
        { label: t('nav.about'), path: '/about' },
        { label: t('nav.contact'), path: '/contact' }
    ];

    const isActive = (path: string) => location.pathname === path;

    const handleLogout = () => {
        logout();
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
        navigate('/signin');
    };

    return (
        <header className="header">
            <div className="header-container">
                <Link to={isAuthenticated ? "/home" : "/"} className="header-logo">
                    <div className="logo-text">
                        <h1>{t('common.company_name')}</h1>
                        <p>{t('common.tagline')}</p>
                    </div>
                </Link>

                <button
                    className="mobile-menu-btn"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle menu"
                >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                <nav className={`header-nav ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="header-auth">
                    {isAuthenticated ? (
                        <div className="user-menu-container">
                            <button
                                className="user-menu-btn"
                                onClick={() => setUserMenuOpen(!userMenuOpen)}
                            >
                                <div className="user-avatar">
                                    <User size={20} />
                                </div>
                                <span className="user-name" title={user?.fullName}>{user?.fullName?.split(' ')[0]}</span>
                                <ChevronDown size={16} className={`chevron ${userMenuOpen ? 'open' : ''}`} />
                            </button>

                            {userMenuOpen && (
                                <>
                                    <div className="menu-overlay" onClick={() => setUserMenuOpen(false)} />
                                    <div className="user-dropdown">
                                        <Link
                                            to="/customer-dashboard"
                                            className="dropdown-item"
                                            onClick={() => setUserMenuOpen(false)}
                                        >
                                            <LayoutDashboard size={16} />
                                            <span>{t('nav.dashboard')}</span>
                                        </Link>
                                        <Link
                                            to="/my-requests"
                                            className="dropdown-item"
                                            onClick={() => setUserMenuOpen(false)}
                                        >
                                            <ClipboardList size={16} />
                                            <span>{t('my_requests.title')}</span>
                                        </Link>
                                        <Link
                                            to="/profile"
                                            className="dropdown-item"
                                            onClick={() => setUserMenuOpen(false)}
                                        >
                                            <User size={16} />
                                            <span>{t('nav.profile')}</span>
                                        </Link>
                                        <div className="dropdown-divider"></div>
                                        <button
                                            onClick={handleLogout}
                                            className="dropdown-item logout-item"
                                        >
                                            <LogOut size={16} />
                                            <span>{t('nav.logout')}</span>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link
                                to="/signin"
                                className="auth-btn signin-btn"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {t('nav.login')}
                            </Link>
                            <Link
                                to="/signup"
                                className="auth-btn signup-btn"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {t('nav.signup')}
                            </Link>
                        </div>
                    )}
                    <LanguageSelector />
                </div>
            </div>
        </header>
    );
};

export default Header;
