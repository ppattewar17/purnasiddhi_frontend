import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    AlertCircle,
    ArrowRight,
    BarChart3,
    BellRing,
    CalendarClock,
    ClipboardCheck,
    Eye,
    EyeOff,
    KeyRound,
    LayoutDashboard,
    Loader2,
    Lock,
    Mail,
    ShieldCheck,
    UserCircle2
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
// Older shared styles: other pages still use some of these class names
import '../Auth/Auth.css';

const AdminLogin: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { login, isAuthenticated, user } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    useEffect(() => {
        if (isAuthenticated && user?.role === 'ADMIN') {
            navigate('/admin/dashboard');
        } else if (isAuthenticated && user?.role !== 'ADMIN') {
            navigate('/customer-dashboard');
        }
    }, [isAuthenticated, user, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authService.signin({
                email: formData.email,
                password: formData.password
            });

            if (response.success && response.data) {
                const { user: userData, token } = response.data;

                if (userData.role !== 'ADMIN') {
                    setError(t('auth_page.admin_denied', 'Access denied. This login is for administrators only.'));
                    setLoading(false);
                    return;
                }

                login(userData, token);
                navigate('/admin/dashboard');
            }
        } catch (err: any) {
            console.error('Admin login error:', err);
            setError(err.error || t('auth_page.admin_invalid', 'Invalid email or password. Please try again.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            variant="admin"
            headline={t('auth_page.admin_headline', 'Admin portal')}
            sub={t('auth_page.admin_sub', 'Manage requests, listings, follow-ups and your team from one place.')}
            features={[
                { icon: LayoutDashboard, title: t('auth_page.af_requests', 'All requests together'), text: t('auth_page.af_requests_text', 'Every service request, approval and edit in one panel.') },
                { icon: CalendarClock, title: t('auth_page.af_followups', 'Follow-ups and calendar'), text: t('auth_page.af_followups_text', 'Never miss a call back or a site visit.') },
                { icon: BarChart3, title: t('auth_page.af_reports', 'Leads and reports'), text: t('auth_page.af_reports_text', 'See interested buyers and how each listing is doing.') }
            ]}
            chips={[
                { icon: BellRing, label: t('auth_page.chip_new', 'New request received') },
                { icon: ClipboardCheck, label: t('auth_page.chip_approved', 'Listing approved') },
                { icon: CalendarClock, label: t('auth_page.chip_followup', 'Follow-up scheduled') }
            ]}
        >
            <div className="au-head">
                <span className="au-badge"><ShieldCheck size={14} /> {t('auth_page.admin_badge', 'Admin access')}</span>
                <h2>{t('auth_page.admin_title', 'Admin login')}</h2>
                <p>{t('auth_page.admin_text', 'Enter your admin email and password to open the dashboard.')}</p>
            </div>

            {error && (
                <div className="au-alert" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="au-form">
                <div className="au-field">
                    <label htmlFor="email">{t('auth_page.admin_email', 'Admin email')}</label>
                    <div className="au-input">
                        <Mail size={18} />
                        <input
                            type="email"
                            id="email"
                            name="email"
                            autoComplete="username"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder={t('auth_page.admin_email_ph', 'admin@example.com')}
                            required
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="au-field">
                    <label htmlFor="password">{t('auth.password')}</label>
                    <div className="au-input">
                        <Lock size={18} />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            name="password"
                            autoComplete="current-password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder={t('auth_page.admin_password_ph', 'Enter admin password')}
                            required
                            disabled={loading}
                        />
                        <button
                            type="button"
                            className="au-eye"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={loading}
                            aria-label={showPassword ? t('auth_page.hide_password', 'Hide password') : t('auth_page.show_password', 'Show password')}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                <button type="submit" className="au-submit" disabled={loading}>
                    {loading ? (
                        <>
                            <Loader2 size={20} className="au-spin" />
                            {t('auth_page.checking', 'Checking...')}
                        </>
                    ) : (
                        <>
                            {t('auth_page.admin_submit', 'Open admin panel')}
                            <ArrowRight size={19} className="au-arrow" />
                        </>
                    )}
                </button>
            </form>

            <p className="au-note">
                <KeyRound size={14} />
                {t('auth_page.admin_note', 'Only authorised administrators can sign in here.')}
            </p>

            <Link to="/signin" className="au-alt">
                <UserCircle2 size={17} />
                {t('auth_page.user_login', 'Not an admin? Go to customer sign in')}
            </Link>
        </AuthLayout>
    );
};

export default AdminLogin;
