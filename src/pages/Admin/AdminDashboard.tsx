import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { adminService, DashboardStats } from '../../services/adminService';
import { getUpcomingMeetings } from '../../services/meetingService';
import {
    Clock,
    CheckCircle,
    XCircle,
    Globe,
    LandPlot,
    Building,
    FileText,
    Users,
    CalendarDays,
    Briefcase,
    ChevronRight,
    RefreshCw,
    Loader
} from 'lucide-react';
import './AdminDashboard.css';

const SUB_SERVICE_LABELS: Record<string, string> = {
    SELL_PLOT: 'Sell plot',
    BUY_PLOT: 'Buy plot',
    LEASE_PLOT: 'Lease plot',
    SOLE_SELLING: 'Sole selling',
    FLAT_SALE: 'Sell flat',
    EXCLUSIVE_SALE: 'Exclusive sale',
    FLAT_RENT_LANDLORD: 'Rent out flat',
    FLAT_RENT_TENANT: 'Looking to rent',
    NEW_FLAT_PURCHASE: 'Buy new flat',
    RESALE_FLAT_PURCHASE: 'Buy resale flat',
    READY_TO_MOVE: 'Ready to move',
    UNDER_CONSTRUCTION: 'Under construction',
    INVESTMENT_FLAT: 'Investment flat'
};

const prettify = (value?: string) =>
    value ? value.toLowerCase().split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';

const typeLabel = (r: any) => SUB_SERVICE_LABELS[r.subService] || prettify(r.subService) || prettify(r.service);

const shortDate = (value?: string) =>
    value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';

/** "Today", "Tomorrow" or a short date, for meetings */
const dayLabel = (value: string) => {
    const d = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const day = new Date(d);
    day.setHours(0, 0, 0, 0);
    const diff = Math.round((day.getTime() - today.getTime()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};

const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
};

const SHORTCUTS = [
    { title: 'Cases', text: 'Review, approve and edit plot & flat requests', icon: FileText, color: '#2563eb', to: '/admin/plots' },
    { title: 'Interested Users', text: 'Buyers interested in each listing', icon: Users, color: '#7c3aed', to: '/admin/leads/interested-plot-users' },
    { title: 'Calendar & Meetings', text: 'Site visits and calls with customers', icon: CalendarDays, color: '#0891b2', to: '/admin/calendar' },
    { title: 'Comprehensive Services', text: 'All service requests, including legal & documents', icon: Briefcase, color: '#16a34a', to: '/admin/comprehensive-services' }
];

const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();

    const [stats, setStats] = useState<DashboardStats>({ pending: 0, approved: 0, rejected: 0, publicListings: 0 });
    const [pendingCases, setPendingCases] = useState<any[]>([]);
    const [meetings, setMeetings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAll = useCallback(async (quiet = false) => {
        if (!token) return;
        quiet ? setRefreshing(true) : setLoading(true);
        const [statsRes, casesRes, meetingsRes] = await Promise.allSettled([
            adminService.getDashboardStats(token),
            adminService.getAllPlots(token, { approvalStatus: 'PENDING', limit: 6 }),
            getUpcomingMeetings()
        ]);
        if (statsRes.status === 'fulfilled' && statsRes.value.data) setStats(statsRes.value.data);
        if (casesRes.status === 'fulfilled') setPendingCases(casesRes.value.data?.cases || []);
        if (meetingsRes.status === 'fulfilled') setMeetings((meetingsRes.value?.data?.meetings || []).slice(0, 5));
        [statsRes, casesRes, meetingsRes].forEach((r) => {
            if (r.status === 'rejected') console.error('Dashboard load failed:', r.reason);
        });
        setLoading(false);
        setRefreshing(false);
    }, [token]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    const kpis = [
        { label: 'Waiting for review', value: stats.pending, icon: Clock, color: '#d97706', to: '/admin/plots?status=PENDING' },
        { label: 'Approved', value: stats.approved, icon: CheckCircle, color: '#16a34a', to: '/admin/plots?status=APPROVED' },
        { label: 'Rejected', value: stats.rejected, icon: XCircle, color: '#dc2626', to: '/admin/plots?status=REJECTED' },
        { label: 'Live on website', value: stats.publicListings, icon: Globe, color: '#2563eb' } // count only, no link
    ];

    const categories = [
        { key: 'PLOT' as const, title: 'Plots', icon: LandPlot, color: '#2563eb' },
        { key: 'FLAT' as const, title: 'Flats', icon: Building, color: '#7c3aed' }
    ];

    if (loading) {
        return (
            <div className="adb-page">
                <div className="adb-loading"><Loader size={28} className="adb-spin" /><p>Loading dashboard…</p></div>
            </div>
        );
    }

    return (
        <div className="adb-page">
            {/* Header */}
            <header className="adb-header">
                <div>
                    <p className="adb-date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <h1>{greeting()}, {user?.fullName?.split(' ')[0] || 'Admin'}</h1>
                    <p className="adb-sub">
                        {stats.pending > 0
                            ? `${stats.pending} request${stats.pending === 1 ? '' : 's'} waiting for your review`
                            : 'You are all caught up — no requests waiting for review'}
                    </p>
                </div>
                <button className="adb-refresh" onClick={() => fetchAll(true)} disabled={refreshing}>
                    <RefreshCw size={16} className={refreshing ? 'adb-spin' : ''} />
                    {refreshing ? 'Refreshing…' : 'Refresh'}
                </button>
            </header>

            {/* KPI tiles */}
            <div className="adb-kpis">
                {kpis.map((k) => {
                    const Icon = k.icon;
                    const body = (
                        <>
                            <div className="adb-kpi-icon"><Icon size={22} /></div>
                            <div className="adb-kpi-body">
                                <span className="adb-kpi-value">{k.value}</span>
                                <span className="adb-kpi-label">{k.label}</span>
                            </div>
                        </>
                    );
                    return k.to ? (
                        <button key={k.label} className="adb-kpi" style={{ ['--accent' as any]: k.color }} onClick={() => navigate(k.to!)}>
                            {body}
                            <ChevronRight size={18} className="adb-kpi-arrow" />
                        </button>
                    ) : (
                        <div key={k.label} className="adb-kpi static" style={{ ['--accent' as any]: k.color }}>
                            {body}
                        </div>
                    );
                })}
            </div>

            <div className="adb-grid">
                {/* Left column */}
                <div className="adb-col">
                    {/* Needs review */}
                    <section className="adb-panel">
                        <div className="adb-panel-head">
                            <div>
                                <h2>Waiting for review</h2>
                                <p>Newest plot and flat requests</p>
                            </div>
                            <button className="adb-link" onClick={() => navigate('/admin/plots?status=PENDING')}>
                                View all <ChevronRight size={16} />
                            </button>
                        </div>
                        {pendingCases.length === 0 ? (
                            <div className="adb-empty"><CheckCircle size={28} /><p>Nothing waiting. Nice work!</p></div>
                        ) : (
                            <ul className="adb-list">
                                {pendingCases.map((c) => {
                                    const d = c.requestData || {};
                                    const flat = c.service === 'FLAT_SERVICES';
                                    const Icon = flat ? Building : LandPlot;
                                    return (
                                        <li key={c._id}>
                                            <button className="adb-row" onClick={() => navigate('/admin/plots?status=PENDING')}>
                                                <span className={`adb-row-icon ${flat ? 'flat' : 'plot'}`}><Icon size={18} /></span>
                                                <span className="adb-row-main">
                                                    <strong>{d.fullName || d.ownerName || c.customerId?.fullName || 'Customer'}</strong>
                                                    <span>
                                                        <em className={`adb-tag ${flat ? 'flat' : 'plot'}`}>{typeLabel(c)}</em>
                                                        {d.locality || d.location || d.preferredLocation || c.metadata?.location || ''}
                                                    </span>
                                                </span>
                                                <span className="adb-row-meta">
                                                    <code>{c.caseId}</code>
                                                    <span>{shortDate(c.createdAt)}</span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>

                    {/* Plot / flat split */}
                    <section className="adb-panel">
                        <div className="adb-panel-head">
                            <div>
                                <h2>Plots and flats</h2>
                                <p>Requests by property type</p>
                            </div>
                            <button className="adb-link" onClick={() => navigate('/admin/comprehensive-services')}>
                                Services <ChevronRight size={16} />
                            </button>
                        </div>
                        <div className="adb-split">
                            {categories.map((cat) => {
                                const s = stats.byCategory?.[cat.key] || { total: 0, pending: 0, approved: 0, publicListings: 0 };
                                const Icon = cat.icon;
                                return (
                                    <div key={cat.key} className="adb-split-card" style={{ ['--accent' as any]: cat.color }}>
                                        <div className="adb-split-top">
                                            <span className="adb-split-icon"><Icon size={20} /></span>
                                            <span className="adb-split-title">{cat.title}</span>
                                            <span className="adb-split-total">{s.total}</span>
                                        </div>
                                        <div className="adb-split-stats">
                                            <div><b style={{ color: '#d97706' }}>{s.pending}</b><span>Pending</span></div>
                                            <div><b style={{ color: '#16a34a' }}>{s.approved}</b><span>Approved</span></div>
                                            <div><b style={{ color: '#2563eb' }}>{s.publicListings}</b><span>Live</span></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>

                {/* Right column */}
                <div className="adb-col">
                    <section className="adb-panel">
                        <div className="adb-panel-head">
                            <div>
                                <h2>Upcoming meetings</h2>
                                <p>Next 7 days</p>
                            </div>
                            <button className="adb-link" onClick={() => navigate('/admin/calendar')}>
                                Calendar <ChevronRight size={16} />
                            </button>
                        </div>
                        {meetings.length === 0 ? (
                            <div className="adb-empty"><CalendarDays size={28} /><p>No meetings scheduled this week.</p></div>
                        ) : (
                            <ul className="adb-list">
                                {meetings.map((m) => (
                                    <li key={m._id}>
                                        <button className="adb-row" onClick={() => navigate('/admin/calendar')}>
                                            <span className="adb-when">
                                                <b>{dayLabel(m.date)}</b>
                                                <span>{m.startTime}</span>
                                            </span>
                                            <span className="adb-row-main">
                                                <strong>{m.title || prettify(m.meetingType)}</strong>
                                                <span>
                                                    {m.customerId?.fullName || 'Customer'}
                                                    {m.plotId?.caseId ? ` · ${m.plotId.caseId}` : ''}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>

            {/* Shortcuts */}
            <section className="adb-section">
                <h2 className="adb-section-title">Go to</h2>
                <div className="adb-shortcuts">
                    {SHORTCUTS.map((s) => {
                        const Icon = s.icon;
                        return (
                            <button key={s.title} className="adb-shortcut" style={{ ['--accent' as any]: s.color }} onClick={() => navigate(s.to)}>
                                <span className="adb-shortcut-icon"><Icon size={20} /></span>
                                <span className="adb-shortcut-body">
                                    <strong>{s.title}</strong>
                                    <span>{s.text}</span>
                                </span>
                                <ChevronRight size={18} className="adb-kpi-arrow" />
                            </button>
                        );
                    })}
                </div>
            </section>
        </div>
    );
};

export default AdminDashboard;
