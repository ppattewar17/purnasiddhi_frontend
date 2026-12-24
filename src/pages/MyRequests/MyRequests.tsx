import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    AlertCircle,
    Building,
    Building2,
    Calendar,
    CheckCircle2,
    ClipboardList,
    Clock,
    Compass,
    FileText,
    Handshake,
    LandPlot,
    Loader2,
    MapPin,
    Plane,
    Plus,
    RefreshCw,
    Ruler,
    Scale,
    Search,
    ShieldCheck,
    Sprout,
    TrendingUp,
    Users,
    XCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { loadMyRequests, MyRequest, RequestBucket, RequestServiceId } from '../../services/myRequestsService';
import '../../styles/site.css';
import './MyRequests.css';

const SERVICE_ICON: Record<RequestServiceId, React.ElementType> = {
    plot: LandPlot,
    flat: Building,
    partnership: Handshake,
    investment: TrendingUp,
    nri: Plane,
    siteVisit: Ruler,
    vastu: Compass,
    legal: Scale,
    farm: Sprout,
    company: Building2,
    verification: ShieldCheck,
    agent: Users
};

const toLabel = (value?: string) =>
    value ? value.split('_').map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(' ') : '';

const formatDate = (value?: string, lang = 'en') =>
    value ? new Date(value).toLocaleDateString(lang === 'en' ? 'en-IN' : `${lang}-IN`, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

type Filter = 'all' | RequestBucket;

const MyRequests: React.FC = () => {
    const { t, i18n } = useTranslation();
    const { token } = useAuth();
    const [requests, setRequests] = useState<MyRequest[]>([]);
    const [failed, setFailed] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<Filter>('all');
    const [service, setService] = useState<'all' | RequestServiceId>('all');
    const [query, setQuery] = useState('');

    const serviceName = (id: RequestServiceId) =>
        ({
            plot: t('my_requests.svc_plot', 'Plot services'),
            flat: t('my_requests.svc_flat', 'Flat services'),
            partnership: t('my_requests.svc_partnership', 'Partnership & sole selling'),
            investment: t('my_requests.svc_investment', 'Investment & JV'),
            nri: t('my_requests.svc_nri', 'NRI services'),
            siteVisit: t('my_requests.svc_site_visit', 'Site visit & measurement'),
            vastu: t('my_requests.svc_vastu', 'Vastu & advisory'),
            legal: t('my_requests.svc_legal', 'Legal & documents'),
            farm: t('my_requests.svc_farm', 'Farm & plot development'),
            company: t('my_requests.svc_company', 'Company partnership'),
            verification: t('my_requests.svc_verification', 'Property verification'),
            agent: t('my_requests.svc_agent', 'Agent / partner registration')
        })[id];

    // Plot and flat request types are translated; other types fall back to a readable label
    const typeName = (r: MyRequest) => {
        if (!r.typeKey) return serviceName(r.serviceId);
        const key = `my_requests.type.${r.typeKey}`;
        return i18n.exists(key) ? t(key) : toLabel(r.typeKey);
    };

    const bucketInfo: Record<RequestBucket, { label: string; icon: React.ElementType }> = {
        pending: { label: t('my_requests.pending', 'Awaiting review'), icon: Clock },
        inProgress: { label: t('my_requests.in_progress', 'In progress'), icon: Loader2 },
        completed: { label: t('my_requests.completed', 'Completed'), icon: CheckCircle2 },
        rejected: { label: t('my_requests.rejected', 'Not approved'), icon: XCircle }
    };

    const steps = [
        t('my_requests.step_submitted', 'Submitted'),
        t('my_requests.step_approved', 'Approved'),
        t('my_requests.step_working', 'In progress'),
        t('my_requests.step_done', 'Completed')
    ];

    const load = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const result = await loadMyRequests(token);
            setRequests(result.requests);
            setFailed(result.failed);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        load();
    }, [load]);

    const counts = useMemo(() => {
        const c: Record<Filter, number> = { all: requests.length, pending: 0, inProgress: 0, completed: 0, rejected: 0 };
        requests.forEach((r) => c[r.bucket]++);
        return c;
    }, [requests]);

    const servicesUsed = useMemo(
        () => Array.from(new Set(requests.map((r) => r.serviceId))),
        [requests]
    );

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return requests.filter((r) => {
            if (filter !== 'all' && r.bucket !== filter) return false;
            if (service !== 'all' && r.serviceId !== service) return false;
            if (!q) return true;
            return [r.caseId, serviceName(r.serviceId), typeName(r), r.location]
                .some((v) => v && String(v).toLowerCase().includes(q));
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [requests, filter, service, query, i18n.language]);

    const tabs: { id: Filter; label: string }[] = [
        { id: 'all', label: t('my_requests.all', 'All') },
        { id: 'pending', label: bucketInfo.pending.label },
        { id: 'inProgress', label: bucketInfo.inProgress.label },
        { id: 'completed', label: bucketInfo.completed.label },
        { id: 'rejected', label: bucketInfo.rejected.label }
    ];

    return (
        <div className="site mr">
            <section className="site-hero has-overlap">
                <div className="site-hero-inner">
                    <span className="site-eyebrow">
                        <ClipboardList size={16} />
                        {t('my_requests.eyebrow', 'Every service in one list')}
                    </span>
                    <h1>{t('my_requests.title', 'My requests')}</h1>
                    <p className="site-hero-sub">
                        {t('my_requests.sub', 'Track everything you have asked us for, and see where each request stands.')}
                    </p>
                </div>
            </section>

            <div className="site-overlap">
                <div className="mr-stats">
                    {(['pending', 'inProgress', 'completed', 'rejected'] as RequestBucket[]).map((b) => {
                        const Icon = bucketInfo[b].icon;
                        return (
                            <button
                                key={b}
                                className={`mr-stat mr-${b}${filter === b ? ' active' : ''}`}
                                onClick={() => setFilter(filter === b ? 'all' : b)}
                            >
                                <span className="mr-stat-icon"><Icon size={20} /></span>
                                <span className="mr-stat-text">
                                    <strong>{loading ? '–' : counts[b]}</strong>
                                    <small>{bucketInfo[b].label}</small>
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <section className="site-section mr-body">
                <div className="site-container">
                    <div className="mr-toolbar">
                        <div className="mr-tabs" role="tablist">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    role="tab"
                                    aria-selected={filter === tab.id}
                                    className={`mr-tab${filter === tab.id ? ' active' : ''}`}
                                    onClick={() => setFilter(tab.id)}
                                >
                                    {tab.label}
                                    <span>{counts[tab.id]}</span>
                                </button>
                            ))}
                        </div>
                        <div className="mr-controls">
                            <div className="mr-search">
                                <Search size={17} />
                                <input
                                    type="search"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder={t('my_requests.search_ph', 'Search by ID, service or place')}
                                    aria-label={t('my_requests.search_ph', 'Search by ID, service or place')}
                                />
                            </div>
                            {servicesUsed.length > 1 && (
                                <select
                                    className="mr-select"
                                    value={service}
                                    onChange={(e) => setService(e.target.value as 'all' | RequestServiceId)}
                                    aria-label={t('my_requests.service', 'Service')}
                                >
                                    <option value="all">{t('my_requests.all_services', 'All services')}</option>
                                    {servicesUsed.map((id) => (
                                        <option key={id} value={id}>{serviceName(id)}</option>
                                    ))}
                                </select>
                            )}
                            <button className="mr-refresh" onClick={load} disabled={loading} aria-label={t('my_requests.refresh', 'Refresh')} title={t('my_requests.refresh', 'Refresh')}>
                                <RefreshCw size={17} className={loading ? 'mr-spin' : ''} />
                            </button>
                        </div>
                    </div>

                    {failed > 0 && !loading && (
                        <div className="mr-warning">
                            <AlertCircle size={17} />
                            {t('my_requests.partial', 'Some requests could not be loaded right now. Please refresh in a moment.')}
                        </div>
                    )}

                    {loading ? (
                        <div className="mr-list">
                            {[0, 1, 2].map((i) => <div key={i} className="mr-skeleton" />)}
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="mr-empty">
                            <FileText size={42} />
                            <h3>{t('my_requests.none', 'No requests yet')}</h3>
                            <p>{t('my_requests.none_text', 'When you ask for a service, it will show up here so you can follow its progress.')}</p>
                            <Link to="/services" className="site-btn site-btn-primary">
                                <Plus size={18} /> {t('my_requests.new', 'Start a new request')}
                            </Link>
                        </div>
                    ) : visible.length === 0 ? (
                        <div className="mr-empty">
                            <Search size={40} />
                            <h3>{t('my_requests.no_match', 'Nothing matches your filters')}</h3>
                            <button className="site-btn site-btn-outline" onClick={() => { setFilter('all'); setService('all'); setQuery(''); }}>
                                {t('my_requests.clear', 'Clear filters')}
                            </button>
                        </div>
                    ) : (
                        <div className="mr-list">
                            {visible.map((r, index) => {
                                const Icon = SERVICE_ICON[r.serviceId];
                                const info = bucketInfo[r.bucket];
                                const BadgeIcon = info.icon;
                                return (
                                    <article key={`${r.serviceId}-${r.id}`} className={`mr-card mr-${r.bucket}`} style={{ '--i': Math.min(index, 8) } as React.CSSProperties}>
                                        <div className="mr-card-head">
                                            <span className="mr-icon"><Icon size={22} /></span>
                                            <div className="mr-titles">
                                                <span className="mr-service">{serviceName(r.serviceId)}</span>
                                                <h3>{typeName(r)}</h3>
                                            </div>
                                            <span className={`mr-badge mr-${r.bucket}`}>
                                                <BadgeIcon size={14} /> {info.label}
                                            </span>
                                        </div>

                                        <div className="mr-meta">
                                            {r.caseId && <span className="mr-id">{r.caseId}</span>}
                                            {r.location && <span><MapPin size={14} /> {r.location}</span>}
                                            <span><Calendar size={14} /> {t('my_requests.submitted_on', 'Submitted {{date}}', { date: formatDate(r.createdAt, i18n.language) })}</span>
                                        </div>

                                        {r.bucket === 'rejected' ? (
                                            <div className="mr-reason">
                                                <XCircle size={17} />
                                                <div>
                                                    <strong>{t('my_requests.reason', 'Reason')}</strong>
                                                    <p>{r.rejectionReason || t('my_requests.no_reason', 'Our team will contact you with more details.')}</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <ol className="mr-track" aria-label={t('my_requests.progress', 'Progress')}>
                                                {steps.map((label, i) => (
                                                    <li key={label} className={i < r.step ? 'done' : i === r.step ? 'current' : ''}>
                                                        <span className="mr-dot">{i < r.step || (i === 3 && r.step === 3) ? <CheckCircle2 size={14} /> : i + 1}</span>
                                                        <span className="mr-step-label">{label}</span>
                                                    </li>
                                                ))}
                                            </ol>
                                        )}

                                        {r.soldAt && (
                                            <p className="mr-sold">
                                                <CheckCircle2 size={16} />
                                                {r.typeKey === 'FLAT_RENT_LANDLORD'
                                                    ? t('my_requests.rented_out', 'Your flat has been rented out')
                                                    : r.typeKey === 'LEASE_PLOT'
                                                        ? t('my_requests.leased', 'Your plot has been leased')
                                                        : t('my_requests.sold', 'Your property has been sold')}
                                                <span>{formatDate(r.soldAt, i18n.language)}</span>
                                            </p>
                                        )}

                                        {r.bucket === 'inProgress' && r.status && !['APPROVED', 'ACCEPTED', 'IN_PROGRESS'].includes(r.status) && (
                                            <p className="mr-stage">{t('my_requests.stage', 'Current stage')}: <strong>{i18n.exists(`my_requests.stage_name.${r.status}`) ? t(`my_requests.stage_name.${r.status}`) : toLabel(r.status)}</strong></p>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default MyRequests;
