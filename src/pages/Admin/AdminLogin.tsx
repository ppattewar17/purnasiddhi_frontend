import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, Eye, EyeOff, CheckCircle, Loader2, Key, Settings, BarChart3, UserCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import '../Auth/Auth.css';

const AdminLogin: React.FC = () => {
    const navigate = useNavigate();
    const { login, isAuthenticated, user } = useAuth();
    const { t } = useTranslation();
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
                    setError('Access denied. Admin credentials required.');
                    setLoading(false);
                    return;
                }

                login(userData, token);
                navigate('/admin/dashboard');
            }
        } catch (err: any) {
            console.error('Admin login error:', err);
            setError(err.error || 'Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Left Side - Admin Branding */}
                <div className="auth-left">
                    <div className="auth-illustration">
                        <div className="auth-illustration-circle">
                            <div className="auth-illustration-icon">
                                <Shield size={120} style={{ color: '#764ba2' }} />
                            </div>
                        </div>
                    </div>
                    <div className="auth-brand-text">
                        <h1>Admin Portal</h1>
                        <p>Manage Everything from One Place</p>
                    </div>
                    <div className="auth-features">
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Settings size={28} />
                            </div>
                            <div className="auth-feature-text">Complete Platform Control</div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <BarChart3 size={28} />
                            </div>
                            <div className="auth-feature-text">Real-time Analytics & Reports</div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Key size={28} />
                            </div>
                            <div className="auth-feature-text">Secure Access Management</div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Admin Login Form */}
                <div className="auth-card admin-auth-card">
                    <div className="auth-header">
                        <div className="admin-badge">
                            <Shield size={16} />
                            ADMIN ACCESS
                        </div>
                        <h2>Admin Login 🔐</h2>
                        <p className="auth-subtitle">Enter your credentials to access the admin panel</p>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="email">
                                <Mail size={18} />
                                Admin Email *
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter admin email"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">
                                <Lock size={18} />
                                Password *
                            </label>
                            <div className="password-input">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter admin password"
                                    required
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={loading}
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-block"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={20} className="spinner" />
                                    Authenticating...
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={20} />
                                    Access Admin Panel
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <div style={{
                            background: 'linear-gradient(135deg, rgba(118, 75, 162, 0.1), rgba(102, 126, 234, 0.1))',
                            padding: '16px',
                            borderRadius: '12px',
                            border: '2px solid rgba(118, 75, 162, 0.2)',
                            marginBottom: '16px'
                        }}>
                            <p style={{
                                fontSize: '13px',
                                fontWeight: '600',
                                color: '#764ba2',
                                marginBottom: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}>
                                <Key size={16} />
                                Default Admin Credentials
                            </p>
                            <p style={{
                                fontSize: '13px',
                                color: '#64748b',
                                lineHeight: '1.6'
                            }}>
                                <strong>Email:</strong> admin@purnasiddhi.com<br />
                                <strong>Password:</strong> admin123
                            </p>
                        </div>
                        <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center', marginBottom: '16px' }}>
                            ⚠️ This portal is restricted to authorized administrators only
                        </p>

                        {/* User Portal Button */}
                        <button
                            type="button"
                            onClick={() => navigate('/signin')}
                            className="user-portal-btn"
                            style={{
                                width: '100%',
                                padding: '12px 20px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 15px rgba(118, 75, 162, 0.3)'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 6px 20px rgba(118, 75, 162, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 15px rgba(118, 75, 162, 0.3)';
                            }}
                        >
                            <UserCircle2 size={20} />
                            User Portal
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
