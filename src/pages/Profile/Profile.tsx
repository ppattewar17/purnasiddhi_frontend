import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import {
    AlertCircle,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Clock,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Lock,
    LogOut,
    Mail,
    MapPin,
    Pencil,
    Phone,
    ShieldCheck,
    User as UserIcon,
    XCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { loadMyRequests, MyRequest } from '../../services/myRequestsService';
import '../../styles/site.css';
import './Profile.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

type FieldErrors = Record<string, string>;
/** key: translation key; text: a server message shown as it is */
type Msg = { type: 'ok' | 'error'; key?: string; text?: string };

const initialsOf = (name?: string) =>
    (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('');

/** 0 empty, 1 weak, 2 fair, 3 strong */
const passwordLevel = (pw: string) => {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw) || (/[a-z]/.test(pw) && /[A-Z]/.test(pw))) score++;
    return Math.max(1, score);
};

/** Turn the API's field errors into { field: message } */
const readErrors = (err: any): { fields: FieldErrors; general?: string } => {
    const data = err?.response?.data;
    const fields: FieldErrors = {};
    (data?.errors || []).forEach((e: any) => {
        if (e.field && !fields[e.field]) fields[e.field] = e.message;
    });
    return { fields, general: Object.keys(fields).length ? undefined : data?.error };
};

const Profile: React.FC = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { user, token, updateUser, logout } = useAuth();

    // ----- personal details -----
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ fullName: '', phoneNumber: '', city: '', address: '' });
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [detailsMsg, setDetailsMsg] = useState<Msg | null>(null);

    // ----- password -----
    const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [showPw, setShowPw] = useState(false);
    const [pwSaving, setPwSaving] = useState(false);
    const [pwErrors, setPwErrors] = useState<FieldErrors>({});
    const [pwMsg, setPwMsg] = useState<Msg | null>(null);

    // ----- request summary -----
    const [requests, setRequests] = useState<MyRequest[] | null>(null);

    const resetForm = () =>
        setForm({
            fullName: user?.fullName || '',
            phoneNumber: user?.phoneNumber || '',
            city: user?.city || '',
            address: user?.address || ''
        });

    useEffect(() => {
        resetForm();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    // Refresh the stored user from the server (picks up changes made elsewhere)
    useEffect(() => {
        if (!token) return;
        axios
            .get(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
            .then((res) => res.data?.data?.user && updateUser(res.data.data.user))
            .catch(() => undefined);
        loadMyRequests(token)
            .then((r) => setRequests(r.requests))
            .catch(() => setRequests([]));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const summary = useMemo(() => {
        const s = { total: 0, pending: 0, inProgress: 0, completed: 0, rejected: 0 };
        (requests || []).forEach((r) => {
            s.total++;
            s[r.bucket]++;
        });
        return s;
    }, [requests]);

    const memberSince = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString(i18n.language === 'en' ? 'en-IN' : `${i18n.language}-IN`, { month: 'long', year: 'numeric' })
        : '';

    const validateDetails = (): FieldErrors => {
        const e: FieldErrors = {};
        if (form.fullName.trim().length < 2) e.fullName = t('profile.err_name', 'Please enter your full name');
        if (!/^[6-9]\d{9}$/.test(form.phoneNumber.trim())) e.phoneNumber = t('profile.err_phone', 'Enter a valid 10-digit mobile number');
        return e;
    };

    const saveDetails = async (e: React.FormEvent) => {
        e.preventDefault();
        setDetailsMsg(null);
        const v = validateDetails();
        setErrors(v);
        if (Object.keys(v).length) return;
        setSaving(true);
        try {
            const res = await axios.put(
                `${API_URL}/auth/profile`,
                {
                    fullName: form.fullName.trim(),
                    phoneNumber: form.phoneNumber.trim(),
                    city: form.city.trim(),
                    address: form.address.trim()
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            updateUser(res.data.data.user);
            setEditing(false);
            setDetailsMsg({ type: 'ok', key: 'profile.saved' });
        } catch (err) {
            const { fields, general } = readErrors(err);
            setErrors(fields);
            if (general || !Object.keys(fields).length) {
                setDetailsMsg(general ? { type: 'error', text: general } : { type: 'error', key: 'profile.save_failed' });
            }
        } finally {
            setSaving(false);
        }
    };

    const level = passwordLevel(pw.newPassword);
    const levelText = ['', t('profile.pw_weak', 'Weak'), t('profile.pw_fair', 'Fair'), t('profile.pw_strong', 'Strong')][level];

    const changePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPwMsg(null);
        const v: FieldErrors = {};
        if (!pw.currentPassword) v.currentPassword = t('profile.err_current', 'Enter your current password');
        if (pw.newPassword.length < 6 || !/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) {
            v.newPassword = t('profile.err_new', 'Use at least 6 characters with a letter and a number');
        }
        if (pw.confirmPassword !== pw.newPassword) v.confirmPassword = t('profile.err_match', 'Passwords do not match');
        setPwErrors(v);
        if (Object.keys(v).length) return;
        setPwSaving(true);
        try {
            await axios.put(`${API_URL}/auth/change-password`, pw, { headers: { Authorization: `Bearer ${token}` } });
            setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setPwMsg({ type: 'ok', key: 'profile.pw_changed' });
        } catch (err) {
            const { fields, general } = readErrors(err);
            // Show the server message in the user's language where we know it
            if (fields.currentPassword) fields.currentPassword = t('profile.err_wrong_current', 'Current password is incorrect');
            if (fields.newPassword && /different/i.test(fields.newPassword)) fields.newPassword = t('profile.err_same', 'New password must be different from the current one');
            setPwErrors(fields);
            if (general || !Object.keys(fields).length) {
                setPwMsg(general ? { type: 'error', text: general } : { type: 'error', key: 'profile.pw_failed' });
            }
        } finally {
            setPwSaving(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/signin');
    };

    const field = (
        name: keyof typeof form,
        label: string,
        Icon: React.ElementType,
        extra: React.InputHTMLAttributes<HTMLInputElement> = {}
    ) => (
        <label className={`pf-field${errors[name] ? ' has-error' : ''}`}>
            <span className="pf-label">{label}</span>
            <span className="pf-input">
                <Icon size={17} />
                <input
                    value={form[name]}
                    onChange={(e) => {
                        setForm({ ...form, [name]: e.target.value });
                        if (errors[name]) setErrors({ ...errors, [name]: '' });
                    }}
                    {...extra}
                />
            </span>
            {errors[name] && <span className="pf-error">{errors[name]}</span>}
        </label>
    );

    const pwField = (name: keyof typeof pw, label: string, autoComplete: string) => (
        <label className={`pf-field${pwErrors[name] ? ' has-error' : ''}`}>
            <span className="pf-label">{label}</span>
            <span className="pf-input">
                <Lock size={17} />
                <input
                    type={showPw ? 'text' : 'password'}
                    value={pw[name]}
                    autoComplete={autoComplete}
                    onChange={(e) => {
                        setPw({ ...pw, [name]: e.target.value });
                        if (pwErrors[name]) setPwErrors({ ...pwErrors, [name]: '' });
                    }}
                />
            </span>
            {pwErrors[name] && <span className="pf-error">{pwErrors[name]}</span>}
        </label>
    );

    const statTiles = [
        { key: 'pending', label: t('my_requests.pending', 'Awaiting review'), icon: Clock, value: summary.pending },
        { key: 'inProgress', label: t('my_requests.in_progress', 'In progress'), icon: Loader2, value: summary.inProgress },
        { key: 'completed', label: t('my_requests.completed', 'Completed'), icon: CheckCircle2, value: summary.completed },
        { key: 'rejected', label: t('my_requests.rejected', 'Not approved'), icon: XCircle, value: summary.rejected }
    ];

    return (
        <div className="site pf">
            <section className="site-hero has-overlap pf-hero">
                <div className="site-hero-inner pf-hero-inner">
                    <div className="pf-avatar" aria-hidden="true">{initialsOf(user?.fullName)}</div>
                    <div className="pf-hero-text">
                        <span className="site-eyebrow">
                            <UserIcon size={16} /> {t('profile.eyebrow', 'My profile')}
                        </span>
                        <h1>{user?.fullName}</h1>
                        <p className="pf-hero-meta">
                            <span><Mail size={15} /> {user?.email}</span>
                            {memberSince && <span><CalendarDays size={15} /> {t('profile.member_since', 'Member since {{date}}', { date: memberSince })}</span>}
                        </p>
                    </div>
                </div>
            </section>

            <div className="site-overlap">
                <div className="pf-summary">
                    <div className="pf-summary-main">
                        <span className="pf-summary-icon"><ClipboardList size={22} /></span>
                        <div>
                            <strong>{requests === null ? '–' : summary.total}</strong>
                            <small>{t('profile.total_requests', 'Requests made')}</small>
                        </div>
                    </div>
                    {statTiles.map((s) => {
                        const Icon = s.icon;
                        return (
                            <div key={s.key} className={`pf-summary-item pf-${s.key}`}>
                                <Icon size={17} />
                                <strong>{requests === null ? '–' : s.value}</strong>
                                <small>{s.label}</small>
                            </div>
                        );
                    })}
                    <Link to="/my-requests" className="pf-summary-link">
                        {t('profile.view_requests', 'View my requests')} <ArrowRight size={16} />
                    </Link>
                </div>
            </div>

            <section className="site-section pf-body">
                <div className="site-container pf-grid">
                    {/* Personal details */}
                    <div className="pf-card pf-details">
                        <div className="pf-card-head">
                            <div>
                                <h2>{t('profile.details', 'Personal details')}</h2>
                                <p>{t('profile.details_sub', 'We use these to contact you about your requests.')}</p>
                            </div>
                            {!editing && (
                                <button className="pf-btn pf-btn-ghost" onClick={() => { setEditing(true); setDetailsMsg(null); }}>
                                    <Pencil size={16} /> {t('profile.edit', 'Edit')}
                                </button>
                            )}
                        </div>

                        {detailsMsg && (
                            <div className={`pf-alert pf-alert-${detailsMsg.type}`}>
                                {detailsMsg.type === 'ok' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                                {detailsMsg.key ? t(detailsMsg.key) : detailsMsg.text}
                            </div>
                        )}

                        {editing ? (
                            <form className="pf-form" onSubmit={saveDetails} noValidate>
                                <div className="pf-row">
                                    {field('fullName', t('profile.full_name', 'Full name'), UserIcon, { autoComplete: 'name', maxLength: 100 })}
                                    {field('phoneNumber', t('profile.phone', 'Mobile number'), Phone, { inputMode: 'numeric', autoComplete: 'tel-national', maxLength: 10 })}
                                </div>
                                <label className="pf-field">
                                    <span className="pf-label">{t('profile.email', 'Email')}</span>
                                    <span className="pf-input is-locked">
                                        <Mail size={17} />
                                        <input value={user?.email || ''} readOnly aria-readonly="true" />
                                        <Lock size={15} className="pf-lock" />
                                    </span>
                                    <span className="pf-hint">{t('profile.email_locked', 'Your email is your sign-in ID and cannot be changed here.')}</span>
                                </label>
                                {field('city', t('profile.city', 'City'), MapPin, { autoComplete: 'address-level2', maxLength: 80, placeholder: t('profile.city_ph', 'e.g. Pune') })}
                                <label className={`pf-field${errors.address ? ' has-error' : ''}`}>
                                    <span className="pf-label">{t('profile.address', 'Address')}</span>
                                    <textarea
                                        className="pf-textarea"
                                        rows={3}
                                        maxLength={300}
                                        value={form.address}
                                        autoComplete="street-address"
                                        placeholder={t('profile.address_ph', 'House / flat, street, area')}
                                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                                    />
                                    {errors.address && <span className="pf-error">{errors.address}</span>}
                                </label>
                                <div className="pf-actions">
                                    <button type="button" className="pf-btn pf-btn-ghost" onClick={() => { setEditing(false); setErrors({}); resetForm(); }} disabled={saving}>
                                        {t('profile.cancel', 'Cancel')}
                                    </button>
                                    <button type="submit" className="pf-btn pf-btn-primary" disabled={saving}>
                                        {saving ? <Loader2 size={17} className="pf-spin" /> : <CheckCircle2 size={17} />}
                                        {saving ? t('profile.saving', 'Saving...') : t('profile.save', 'Save changes')}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <dl className="pf-info">
                                <div><dt><UserIcon size={16} /> {t('profile.full_name', 'Full name')}</dt><dd>{user?.fullName}</dd></div>
                                <div><dt><Phone size={16} /> {t('profile.phone', 'Mobile number')}</dt><dd>{user?.phoneNumber}</dd></div>
                                <div><dt><Mail size={16} /> {t('profile.email', 'Email')}</dt><dd>{user?.email}</dd></div>
                                <div><dt><MapPin size={16} /> {t('profile.city', 'City')}</dt><dd className={user?.city ? '' : 'is-empty'}>{user?.city || t('profile.not_added', 'Not added')}</dd></div>
                                <div className="pf-info-wide"><dt><MapPin size={16} /> {t('profile.address', 'Address')}</dt><dd className={user?.address ? '' : 'is-empty'}>{user?.address || t('profile.not_added', 'Not added')}</dd></div>
                            </dl>
                        )}
                    </div>

                    <div className="pf-side">
                        {/* Password */}
                        <div className="pf-card">
                            <div className="pf-card-head">
                                <div>
                                    <h2><KeyRound size={19} /> {t('profile.password', 'Change password')}</h2>
                                    <p>{t('profile.password_sub', 'Choose a password you do not use anywhere else.')}</p>
                                </div>
                            </div>

                            {pwMsg && (
                                <div className={`pf-alert pf-alert-${pwMsg.type}`}>
                                    {pwMsg.type === 'ok' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                                    {pwMsg.key ? t(pwMsg.key) : pwMsg.text}
                                </div>
                            )}

                            <form className="pf-form" onSubmit={changePassword} noValidate>
                                {pwField('currentPassword', t('profile.current_pw', 'Current password'), 'current-password')}
                                {pwField('newPassword', t('profile.new_pw', 'New password'), 'new-password')}
                                {pw.newPassword && (
                                    <div className="pf-strength" data-level={level}>
                                        <span /><span /><span />
                                        <em>{levelText}</em>
                                    </div>
                                )}
                                {pwField('confirmPassword', t('profile.confirm_pw', 'Confirm new password'), 'new-password')}
                                <div className="pf-actions pf-actions-split">
                                    <button type="button" className="pf-show" onClick={() => setShowPw(!showPw)}>
                                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                                        {showPw ? t('profile.hide', 'Hide passwords') : t('profile.show', 'Show passwords')}
                                    </button>
                                    <button type="submit" className="pf-btn pf-btn-primary" disabled={pwSaving}>
                                        {pwSaving ? <Loader2 size={17} className="pf-spin" /> : <ShieldCheck size={17} />}
                                        {t('profile.update_pw', 'Update password')}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Account */}
                        <div className="pf-card pf-account">
                            <h2>{t('profile.account', 'Account')}</h2>
                            <ul>
                                <li>
                                    <span>{t('profile.account_status', 'Status')}</span>
                                    <strong className="pf-active"><span className="pf-dot" /> {t('profile.active', 'Active')}</strong>
                                </li>
                                {memberSince && (
                                    <li>
                                        <span>{t('profile.joined', 'Joined')}</span>
                                        <strong>{memberSince}</strong>
                                    </li>
                                )}
                            </ul>
                            <button className="pf-btn pf-btn-danger" onClick={handleLogout}>
                                <LogOut size={17} /> {t('profile.sign_out', 'Sign out')}
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Profile;
