import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Home, TrendingUp, Shield, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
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
        setFormData(prev => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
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
                setServerError('Failed to sign in. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Left Side - Branding & Features */}
                <div className="auth-left">
                    <div className="auth-illustration">
                        <div className="auth-illustration-circle">
                            <div className="auth-illustration-icon">🏡</div>
                        </div>
                    </div>
                    <div className="auth-brand-text">
                        <h1>Purnasiddhi</h1>
                        <p>One Call. Complete Property Solution.</p>
                    </div>
                    <div className="auth-features">
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Home size={28} />
                            </div>
                            <div className="auth-feature-text">Buy, Sell & Lease Properties</div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <TrendingUp size={28} />
                            </div>
                            <div className="auth-feature-text">Investment Opportunities</div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Shield size={28} />
                            </div>
                            <div className="auth-feature-text">Legal Verification & Support</div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Welcome Back! 👋</h2>
                        <p className="auth-subtitle">Sign in to your account to continue</p>
                    </div>

                    {serverError && (
                        <div className="alert alert-error">
                            ⚠️ {serverError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="email">📧 {t('auth.email')} *</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={errors.email ? 'error' : ''}
                                placeholder="Enter your email address"
                                disabled={loading}
                            />
                            {errors.email && <span className="error-message">❌ {errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">🔒 {t('auth.password')} *</label>
                            <div className="password-input">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={errors.password ? 'error' : ''}
                                    placeholder="Enter your password"
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            {errors.password && <span className="error-message">❌ {errors.password}</span>}
                        </div>

                        <div className="form-extra">
                            <Link to="/forgot-password" className="forgot-link">
                                Forgot Password? 🔑
                            </Link>
                        </div>

                        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 size={20} className="spinner" />
                                    Signing In...
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={20} />
                                    {t('auth.sign_in')}
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            {t('auth.dont_have_account')} <Link to="/signup">Create Account ✨</Link>
                        </p>
                        <p className="admin-link">
                            <Link to="/admin/login">🔐 {t('admin.dashboard')}</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignIn;
