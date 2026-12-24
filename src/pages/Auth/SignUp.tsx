import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    AlertCircle,
    ArrowRight,
    BellRing,
    ClipboardList,
    Eye,
    EyeOff,
    HeartHandshake,
    Loader2,
    Lock,
    Mail,
    MessageCircle,
    Phone,
    Search,
    ShieldCheck,
    User,
    UserPlus
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
// Older shared styles: other pages still use some of these class names
import './Auth.css';

// 0 = empty, 1 = weak, 2 = fair, 3 = strong
const passwordLevel = (value: string) => {
    if (!value) return 0;
    let score = 0;
    if (value.length >= 6) score++;
    if (/[A-Za-z]/.test(value) && /\d/.test(value)) score++;
    if (value.length >= 10 || /[^A-Za-z0-9]/.test(value)) score++;
    return Math.max(1, score);
};

const SignUp: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { t } = useTranslation();

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        password: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

        if (!formData.fullName.trim()) {
            newErrors.fullName = t('auth.name_required');
        } else if (formData.fullName.trim().length < 2) {
            newErrors.fullName = t('auth.name_required');
        }

        if (!formData.email.trim()) {
            newErrors.email = t('auth.email_required');
        } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
            newErrors.email = t('validation.invalid_email');
        }

        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = t('auth.phone_required');
        } else if (!/^[6-9]\d{9}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = t('validation.invalid_phone');
        }

        if (!formData.password) {
            newErrors.password = t('auth.password_required');
        } else if (formData.password.length < 6) {
            newErrors.password = t('validation.password_min_length');
        } else if (!/^(?=.*[A-Za-z])(?=.*\d)/.test(formData.password)) {
            newErrors.password = t('auth_page.password_rule', 'Use at least 6 characters, with a letter and a number.');
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = t('auth_page.confirm_required', 'Please type your password again.');
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = t('validation.password_mismatch');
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
            const response = await authService.signup(formData);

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
                setServerError(t('auth_page.signup_failed', 'Could not create your account. Please try again.'));
            }
        } finally {
            setLoading(false);
        }
    };

    const level = passwordLevel(formData.password);
    const levelLabel = [
        '',
        t('auth_page.pw_weak', 'Weak'),
        t('auth_page.pw_fair', 'Fair'),
        t('auth_page.pw_strong', 'Strong')
    ][level];
    const passwordsMatch = formData.confirmPassword !== '' && formData.confirmPassword === formData.password;

    const fieldClass = (name: string) => `au-field${errors[name] ? ' has-error' : ''}`;

    return (
        <AuthLayout
            wide
            headline={t('auth_page.signup_headline', 'Start your property journey today.')}
            sub={t('auth_page.signup_sub', 'One account for every service: buying, selling, verification, legal help and more.')}
            features={[
                { icon: ClipboardList, title: t('auth_page.sf_track', 'Track every request'), text: t('auth_page.sf_track_text', 'See the status of each request from your dashboard.') },
                { icon: BellRing, title: t('auth_page.sf_updates', 'Updates from our team'), text: t('auth_page.sf_updates_text', 'Know as soon as your request moves forward.') },
                { icon: HeartHandshake, title: t('auth_page.sf_support', 'A team that calls back'), text: t('auth_page.sf_support_text', 'Real people help you at every step.') }
            ]}
            chips={[
                { icon: Search, label: t('auth_page.chip_search', 'Property search started') },
                { icon: ShieldCheck, label: t('auth_page.chip_docs', 'Documents verified') },
                { icon: MessageCircle, label: t('auth_page.chip_call', 'Team will call you') }
            ]}
        >
            <div className="au-head">
                <h2>{t('auth.create_account')}</h2>
                <p>{t('auth_page.signup_text', 'It takes less than a minute.')}</p>
            </div>

            {serverError && (
                <div className="au-alert" role="alert">
                    <AlertCircle size={18} />
                    <span>{serverError}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="au-form" noValidate>
                <div className={fieldClass('fullName')}>
                    <label htmlFor="fullName">{t('auth.full_name')}</label>
                    <div className="au-input">
                        <User size={18} />
                        <input
                            type="text"
                            id="fullName"
                            name="fullName"
                            autoComplete="name"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder={t('auth_page.name_ph', 'Your full name')}
                            disabled={loading}
                            aria-invalid={!!errors.fullName}
                        />
                    </div>
                    {errors.fullName && <span className="au-error">{errors.fullName}</span>}
                </div>

                <div className="au-row">
                    <div className={fieldClass('email')}>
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

                    <div className={fieldClass('phoneNumber')}>
                        <label htmlFor="phoneNumber">{t('auth.phone_number')}</label>
                        <div className="au-input">
                            <Phone size={18} />
                            <input
                                type="tel"
                                id="phoneNumber"
                                name="phoneNumber"
                                autoComplete="tel"
                                inputMode="numeric"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                placeholder={t('auth_page.phone_ph', '10-digit mobile')}
                                disabled={loading}
                                maxLength={10}
                                aria-invalid={!!errors.phoneNumber}
                            />
                        </div>
                        {errors.phoneNumber && <span className="au-error">{errors.phoneNumber}</span>}
                    </div>
                </div>

                <div className={fieldClass('password')}>
                    <label htmlFor="password">{t('auth.password')}</label>
                    <div className="au-input">
                        <Lock size={18} />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            name="password"
                            autoComplete="new-password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder={t('auth_page.new_password_ph', 'Create a password')}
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
                    {errors.password ? (
                        <span className="au-error">{errors.password}</span>
                    ) : formData.password ? (
                        <div className="au-strength" data-level={level}>
                            <div className="au-strength-bar"><span /><span /><span /></div>
                            <small>{levelLabel}</small>
                        </div>
                    ) : (
                        <span className="au-hint">{t('auth_page.password_rule', 'Use at least 6 characters, with a letter and a number.')}</span>
                    )}
                </div>

                <div className={fieldClass('confirmPassword')}>
                    <label htmlFor="confirmPassword">{t('auth.confirm_password')}</label>
                    <div className="au-input">
                        <Lock size={18} />
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            id="confirmPassword"
                            name="confirmPassword"
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder={t('auth_page.confirm_ph', 'Type it again')}
                            disabled={loading}
                            aria-invalid={!!errors.confirmPassword}
                        />
                        <button
                            type="button"
                            className="au-eye"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            aria-label={showConfirmPassword ? t('auth_page.hide_password', 'Hide password') : t('auth_page.show_password', 'Show password')}
                        >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.confirmPassword ? (
                        <span className="au-error">{errors.confirmPassword}</span>
                    ) : passwordsMatch ? (
                        <span className="au-hint au-match">{t('auth_page.pw_match', 'Passwords match')}</span>
                    ) : null}
                </div>

                <button type="submit" className="au-submit" disabled={loading}>
                    {loading ? (
                        <>
                            <Loader2 size={20} className="au-spin" />
                            {t('auth_page.creating', 'Creating your account...')}
                        </>
                    ) : (
                        <>
                            <UserPlus size={19} />
                            {t('auth.create_account')}
                            <ArrowRight size={19} className="au-arrow" />
                        </>
                    )}
                </button>
            </form>

            <div className="au-divider">{t('auth_page.have_account', 'Already a member?')}</div>
            <p className="au-switch">
                {t('auth.already_have_account')}
                <Link to="/signin">{t('auth.sign_in')}</Link>
            </p>
        </AuthLayout>
    );
};

export default SignUp;
