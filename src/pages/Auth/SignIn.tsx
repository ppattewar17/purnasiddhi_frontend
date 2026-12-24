import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    AlertCircle,
    ArrowRight,
    CalendarCheck,
    Eye,
    EyeOff,
    FileCheck2,
    Home,
    Loader2,
    Lock,
    Mail,
    ShieldCheck,
    TrendingUp,
    UserCog
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
// Older shared styles: other pages still use some of these class names
import './Auth.css';

const SignIn: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { t } = useTranslation();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
        setServerError('');
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.email.trim()) {
            newErrors.email = t('auth.email_required');
        } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
            newErrors.email = t('validation.invalid_email');
        }

        if (!formData.password) {
            newErrors.password = t('auth.password_required');
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setServerError('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const response = await authService.signin(formData);

            if (response.success && response.data) {
                login(response.data.user, response.data.token);
                navigate('/customer-dashboard');
            }
        } catch (error: any) {
            if (error.errors && Array.isArray(error.errors)) {
                const fieldErrors: Record<string, string> = {};
                error.errors.forEach((err: any) => {
                    fieldErrors[err.field] = err.message;
                });
                setErrors(fieldErrors);
            } else if (error.error) {
                setServerError(error.error);
            } else {
                setServerError(t('auth_page.signin_failed', 'Could not sign you in. Please try again.'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            headline={t('auth_page.signin_headline', 'Your property journey, in one place.')}
            sub={t('auth_page.signin_sub', 'Sign in to track your requests, see updates from our team and explore available properties.')}
            features={[
                { icon: Home, title: t('auth_page.f_buy', 'Buy, sell and rent'), text: t('auth_page.f_buy_text', 'Plots and flats across Pune, checked by our team.') },
                { icon: ShieldCheck, title: t('auth_page.f_verify', 'Verified documents'), text: t('auth_page.f_verify_text', '7/12, 8A, title and legal checks before you decide.') },
                { icon: TrendingUp, title: t('auth_page.f_invest', 'Investment support'), text: t('auth_page.f_invest_text', 'Joint ventures, land partnerships and expert advice.') }
            ]}
            chips={[
                { icon: FileCheck2, label: t('auth_page.chip_docs', 'Documents verified') },
                { icon: CalendarCheck, label: t('auth_page.chip_visit', 'Site visit booked') },
                { icon: Home, label: t('auth_page.chip_listed', 'Property listed') }
            ]}
        >
            <div className="au-head">
                <h2>{t('auth_page.signin_title', 'Welcome back')}</h2>
                <p>{t('auth_page.signin_text', 'Sign in to your account to continue.')}</p>
            </div>

            {serverError && (
                <div className="au-alert" role="alert">
                    <AlertCircle size={18} />
                    <span>{serverError}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="au-form" noValidate>
                <div className={`au-field${errors.email ? ' has-error' : ''}`}>
                    <label htmlFor="email">{t('auth.email')}</label>
                    <div className="au-input">
                        <Mail size={18} />
                        <input
                            type="email"
                            id="email"
                            name="email"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder={t('auth_page.email_ph', 'you@example.com')}
                            disabled={loading}
                            aria-invalid={!!errors.email}
                        />
                    </div>
                    {errors.email && <span className="au-error">{errors.email}</span>}
                </div>

                <div className={`au-field${errors.password ? ' has-error' : ''}`}>
                    <div className="au-label-row">
                        <label htmlFor="password">{t('auth.password')}</label>
                        <Link to="/forgot-password" className="au-link">{t('auth.forgot_password')}</Link>
                    </div>
                    <div className="au-input">
                        <Lock size={18} />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            name="password"
                            autoComplete="current-password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder={t('auth_page.password_ph', 'Enter your password')}
                            disabled={loading}
                            aria-invalid={!!errors.password}
                        />
                        <button
                            type="button"
                            className="au-eye"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? t('auth_page.hide_password', 'Hide password') : t('auth_page.show_password', 'Show password')}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.password && <span className="au-error">{errors.password}</span>}
                </div>

                <button type="submit" className="au-submit" disabled={loading}>
                    {loading ? (
                        <>
                            <Loader2 size={20} className="au-spin" />
                            {t('auth_page.signing_in', 'Signing in...')}
                        </>
                    ) : (
                        <>
                            {t('auth.sign_in')}
                            <ArrowRight size={19} className="au-arrow" />
                        </>
                    )}
                </button>
            </form>

            <div className="au-divider">{t('auth_page.new_here', 'New here?')}</div>
            <p className="au-switch">
                {t('auth.dont_have_account')}
                <Link to="/signup">{t('auth.create_account')}</Link>
            </p>

            <Link to="/admin/login" className="au-alt">
                <UserCog size={17} />
                {t('auth_page.admin_login', 'Admin login')}
            </Link>
        </AuthLayout>
    );
};

export default SignIn;
