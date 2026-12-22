import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, UserPlus, CheckCircle, Users, Award, HeartHandshake } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import './Auth.css';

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
        setFormData(prev => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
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
            newErrors.password = t('validation.password_min_length');
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = t('auth.confirm_password');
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
                setServerError('Failed to create account. Please try again.');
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
                            <div className="auth-illustration-icon">🚀</div>
                        </div>
                    </div>
                    <div className="auth-brand-text">
                        <h1>Join Purnasiddhi</h1>
                        <p>Start Your Property Journey Today!</p>
                    </div>
                    <div className="auth-features">
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Users size={28} />
                            </div>
                            <div className="auth-feature-text">Join 10,000+ Happy Customers</div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Award size={28} />
                            </div>
                            <div className="auth-feature-text">Trusted Property Services</div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <HeartHandshake size={28} />
                            </div>
                            <div className="auth-feature-text">Personalized Support 24/7</div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Signup Form */}
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Create Account ✨</h2>
                        <p className="auth-subtitle">Sign up to get started with Purnasiddhi</p>
                    </div>

                    {serverError && (
                        <div className="alert alert-error">
                            ⚠️ {serverError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="fullName">👤 {t('auth.full_name')} *</label>
                            <input
                                type="text"
                                id="fullName"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                className={errors.fullName ? 'error' : ''}
                                placeholder="Enter your full name"
                                disabled={loading}
                            />
                            {errors.fullName && <span className="error-message">❌ {errors.fullName}</span>}
                        </div>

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
                            <label htmlFor="phoneNumber">📱 {t('auth.phone_number')} *</label>
                            <input
                                type="tel"
                                id="phoneNumber"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                className={errors.phoneNumber ? 'error' : ''}
                                placeholder="Enter 10-digit mobile number"
                                disabled={loading}
                                maxLength={10}
                            />
                            {errors.phoneNumber && <span className="error-message">❌ {errors.phoneNumber}</span>}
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
                                    placeholder="Create a strong password"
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

                        <div className="form-group">
                            <label htmlFor="confirmPassword">🔐 {t('auth.confirm_password')} *</label>
                            <div className="password-input">
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={errors.confirmPassword ? 'error' : ''}
                                    placeholder="Confirm your password"
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    tabIndex={-1}
                                >
                                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            {errors.confirmPassword && <span className="error-message">❌ {errors.confirmPassword}</span>}
                        </div>

                        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 size={20} className="spinner" />
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    <UserPlus size={20} />
                                    {t('auth.sign_up')}
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            {t('auth.already_have_account')} <Link to="/signin">Sign In 🔑</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUp;
