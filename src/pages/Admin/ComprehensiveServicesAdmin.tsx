import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    partnershipAdminService,
    investmentAdminService,
    nriServiceAdminService,
    siteVisitAdminService,
    vastuAdvisoryAdminService,
    legalAssistanceAdminService,
    agentPartnerAdminService,
    farmDevelopmentAdminService,
    companyPartnershipAdminService,
    verificationAdminService,
    requestCompletionService
} from '../../services/adminComprehensiveService';
import { adminService } from '../../services/adminService';
import {
    Handshake,
    TrendingUp,
    Plane,
    Ruler,
    Compass,
    Scale,
    Users,
    Sprout,
    Building2,
    LandPlot,
    Building,
    FileText,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    ArrowLeft,
    ThumbsUp,
    ThumbsDown,
    Search,
    RefreshCw,
    ChevronRight,
    Pencil,
    Image as ImageIcon,
    Inbox,
    Loader,
    ListChecks,
    ShieldCheck,
    CheckCheck,
    RotateCcw,
    X as CloseIcon
} from 'lucide-react';
import SubmittedDetails, { toLabel } from './SubmittedDetails';
import EditRequestModal from './EditRequestModal';
import './ComprehensiveServicesAdmin.css';

// ---------------------------------------------------------------------------
// Service catalogue
// ---------------------------------------------------------------------------

type ServiceId =
    | 'plotServices' | 'flatServices'
    | 'partnership' | 'investment' | 'nriService' | 'siteVisit' | 'vastuAdvisory'
    | 'legalAssistance' | 'agentPartner' | 'farmDevelopment' | 'companyPartnership' | 'propertyVerification';

type Bucket = 'pending' | 'inProgress' | 'completed' | 'rejected';
type Visibility = 'LOW' | 'MEDIUM' | 'HIGH';

interface ServiceDef {
    id: ServiceId;
    title: string;
    description: string;
    icon: React.ElementType;
    color: string;
    /** Plot and flat requests are "cases" with their own approve/reject flow */
    caseService?: 'PLOT_SERVICES' | 'FLAT_SERVICES';
}

const PROPERTY_SERVICES: ServiceDef[] = [
    { id: 'plotServices', title: 'Plot Services', description: 'Sell, buy, lease and sole-selling plot requests', icon: LandPlot, color: '#2563eb', caseService: 'PLOT_SERVICES' },
    { id: 'flatServices', title: 'Flat Services', description: 'Flat sale, rent and purchase requests', icon: Building, color: '#7c3aed', caseService: 'FLAT_SERVICES' }
];

const OTHER_SERVICES: ServiceDef[] = [
    { id: 'partnership', title: 'Partnership & Sole Selling', description: 'Owners listing land with us', icon: Handshake, color: '#ea580c' },
    { id: 'investment', title: 'Investment & JV', description: 'Investor and joint-venture enquiries', icon: TrendingUp, color: '#9333ea' },
    { id: 'nriService', title: 'NRI Services', description: 'Property help for NRIs', icon: Plane, color: '#0284c7' },
    { id: 'siteVisit', title: 'Site Visit & Measurement', description: 'Visits, surveys and measurement', icon: Ruler, color: '#16a34a' },
    { id: 'vastuAdvisory', title: 'Vastu & Advisory', description: 'Vastu and property advice', icon: Compass, color: '#dc2626' },
    { id: 'legalAssistance', title: 'Legal & Documents', description: 'Title checks and paperwork', icon: Scale, color: '#4f46e5' },
    { id: 'agentPartner', title: 'Agent / Local Partner', description: 'Agent registrations', icon: Users, color: '#0891b2' },
    { id: 'farmDevelopment', title: 'Farm & Plot Development', description: 'Farmhouse and land development', icon: Sprout, color: '#65a30d' },
    { id: 'companyPartnership', title: 'Company Partnership', description: 'Builders and companies', icon: Building2, color: '#c2410c' },
    { id: 'propertyVerification', title: 'Property Verification', description: 'Title and record checks before buying', icon: ShieldCheck, color: '#0f766e' }
];

const ALL_SERVICES = [...PROPERTY_SERVICES, ...OTHER_SERVICES];
const serviceById = (id: string) => ALL_SERVICES.find((s) => s.id === id);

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
const subServiceLabel = (value?: string) => (value ? SUB_SERVICE_LABELS[value] || toLabel(value) : '—');

const BUCKETS: { id: Bucket; label: string; color: string; icon: React.ElementType }[] = [
    { id: 'pending', label: 'Pending', color: '#d97706', icon: Clock },
    { id: 'inProgress', label: 'In progress', color: '#2563eb', icon: FileText },
    { id: 'completed', label: 'Completed', color: '#16a34a', icon: CheckCircle },
    { id: 'rejected', label: 'Rejected', color: '#dc2626', icon: XCircle }
];

// ---------------------------------------------------------------------------
// Helpers to read the different request shapes
// ---------------------------------------------------------------------------

const isCase = (id: string) => !!serviceById(id)?.caseService;

/** Services whose requests have a "type" (plot/flat sub-service, legal service type) */
const hasTypes = (id: string) => isCase(id) || id === 'legalAssistance' || id === 'propertyVerification';
const typeKeyOf = (id: string, r: any): string | undefined =>
    isCase(id) ? r.subService
        : id === 'legalAssistance' ? r.serviceType
            : id === 'propertyVerification' ? r.propertyDetails?.propertyType
                : undefined;

/** Stages an admin can move a request to after approval (only services with a status API) */
const STATUS_FLOW: Partial<Record<ServiceId, string[]>> = {
    legalAssistance: ['APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    companyPartnership: ['UNDER_REVIEW', 'DUE_DILIGENCE', 'NEGOTIATION', 'LEGAL_VERIFICATION', 'APPROVED',
        'AGREEMENT_DRAFTING', 'AGREEMENT_SIGNED', 'IN_EXECUTION', 'ON_HOLD', 'COMPLETED', 'CANCELLED'],
    propertyVerification: ['ACCEPTED', 'ADDITIONAL_INFO_REQUIRED', 'VERIFICATION_IN_PROGRESS', 'PROFESSIONAL_REVIEW',
        'REPORT_PREPARATION', 'REPORT_READY', 'DELIVERED', 'CLOSED', 'CANCELLED']
};

/** Property verification stages (its own status field, "caseStatus") */
const VERIFICATION_DONE = ['DELIVERED', 'CLOSED'];
const VERIFICATION_NEW = ['DRAFT', 'SUBMITTED', 'PAYMENT_PENDING', 'PAYMENT_CONFIRMED', 'UNDER_INITIAL_REVIEW'];

/** Which status group a request belongs to (same rules for every card and list) */
const bucketOf = (id: string, r: any): Bucket => {
    if (id === 'agentPartner') {
        if (r.registrationStatus === 'APPROVED') return 'completed';
        if (r.registrationStatus === 'REJECTED') return 'rejected';
        return r.registrationStatus === 'PENDING' ? 'pending' : 'inProgress';
    }
    if (id === 'propertyVerification') {
        if (r.caseStatus === 'REJECTED' || r.caseStatus === 'CANCELLED') return 'rejected';
        if (VERIFICATION_DONE.includes(r.caseStatus)) return 'completed';
        return VERIFICATION_NEW.includes(r.caseStatus) || !r.caseStatus ? 'pending' : 'inProgress';
    }
    if (r.approvalStatus === 'REJECTED' || r.status === 'REJECTED' || r.status === 'CANCELLED') return 'rejected';
    if (r.status === 'COMPLETED') return 'completed';
    if (r.approvalStatus === 'APPROVED' || r.status === 'IN_PROGRESS') return 'inProgress';
    return 'pending';
};

/** Approved and still open: the admin can mark it completed (agent registrations have no "completed" step) */
const canComplete = (id: string, r: any) => id !== 'agentPartner' && bucketOf(id, r) === 'inProgress';
const canReopen = (id: string, r: any) => id !== 'agentPartner' && bucketOf(id, r) === 'completed' && !r.soldAt;
const isRentListing = (r: any) => r?.subService === 'FLAT_RENT_LANDLORD';

const personOf = (id: string, r: any) => {
    if (id === 'agentPartner') return { name: r.name, phone: r.phone };
    if (isCase(id)) {
        const d = r.requestData || {};
        return {
            name: d.fullName || d.ownerName || d.name || r.customerId?.fullName,
            phone: d.phoneNumber || d.contactNumber || d.ownerContact || r.customerId?.phoneNumber
        };
    }
    const p = r.contactPerson || r.ownerDetails || r.investorDetails || r.nriDetails || r.customerDetails || r.clientDetails || {};
    return {
        name: p.name || p.fullName || r.customerId?.fullName,
        phone: p.contactNumber || p.phoneNumber || r.customerId?.phoneNumber
    };
};

const locationOf = (id: string, r: any): string | undefined => {
    if (id === 'propertyVerification') {
        const l = r.propertyDetails?.location || {};
        return [l.village || l.locality, l.taluka, l.district].filter(Boolean).join(', ') || undefined;
    }
    if (isCase(id)) {
        const d = r.requestData || {};
        return d.locality || d.location || d.propertyLocation || d.preferredLocation || r.metadata?.location;
    }
    return r.propertyDetails?.location || r.siteDetails?.location || r.siteDetails?.city || r.farmDetails?.location || r.propertyInfo?.location || r.nriDetails?.currentCountry || r.city;
};

const formatDate = (value?: string) =>
    value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/** Load every request of one service (each API returns its list under a different key) */
const loadService = async (id: ServiceId, token: string): Promise<any[]> => {
    switch (id) {
        case 'plotServices':
        case 'flatServices': {
            const res: any = await adminService.getAllPlots(token, { service: serviceById(id)!.caseService, limit: 500 });
            return res?.data?.cases || [];
        }
        case 'partnership':
            return (await partnershipAdminService.getAllPartnerships(token)).data?.data?.partnerships || [];
        case 'investment':
            return (await investmentAdminService.getAllInvestments(token)).data?.data?.investments || [];
        case 'nriService':
            return (await nriServiceAdminService.getAllNRIServices(token)).data?.data?.nriServices || [];
        case 'siteVisit':
            return (await siteVisitAdminService.getAllSiteVisits(token)).data?.data?.siteVisits || [];
        case 'vastuAdvisory':
            return (await vastuAdvisoryAdminService.getAllVastuAdvisories(token)).data?.data?.advisories || [];
        case 'legalAssistance':
            return (await legalAssistanceAdminService.getAllLegalAssistance(token)).data?.data?.requests || [];
        case 'agentPartner': {
            const data = (await agentPartnerAdminService.getAllAgents(token)).data?.data;
            return Array.isArray(data) ? data : data?.agents || [];
        }
        case 'farmDevelopment':
            return (await farmDevelopmentAdminService.getAllFarmProjects(token)).data?.data?.farmDevelopments || [];
        case 'companyPartnership': {
            // This API returns its list as "partnerships"
            const data = (await companyPartnershipAdminService.getAllPartnerships(token)).data?.data;
            return data?.partnerships || data?.companyPartnerships || [];
        }
        case 'propertyVerification': {
            // Verification keeps its stage in "caseStatus"; copy it to "status" so badges and the status modal work
            const cases = (await verificationAdminService.getAllCases(token)).data?.data?.cases || [];
            return cases.map((c: any) => ({ ...c, status: c.caseStatus }));
        }
        default:
            return [];
    }
};

const countBuckets = (id: string, items: any[]) => {
    const counts: Record<Bucket, number> = { pending: 0, inProgress: 0, completed: 0, rejected: 0 };
    items.forEach((r) => { counts[bucketOf(id, r)] += 1; });
    return { total: items.length, ...counts };
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const ComprehensiveServicesAdmin: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useAuth();

    const [activeTab, setActiveTab] = useState<ServiceId | 'overview'>('overview');
    const [lists, setLists] = useState<Partial<Record<ServiceId, any[]>>>({});
    const [failed, setFailed] = useState<ServiceId[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // List view filters
    const [bucketFilter, setBucketFilter] = useState<Bucket | 'all'>('all');
    const [subFilter, setSubFilter] = useState('all');
    const [search, setSearch] = useState('');

    // Modals
    const [selectedRequest, setSelectedRequest] = useState<any>(null);
    const [showModal, setShowModal] = useState(false);
    const [showApprovalModal, setShowApprovalModal] = useState(false);
    const [editRequest, setEditRequest] = useState<any>(null);
    const [approvalAction, setApprovalAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
    const [rejectionReason, setRejectionReason] = useState('');
    const [visibility, setVisibility] = useState<Visibility>('MEDIUM');
    const [processing, setProcessing] = useState(false);

    // Status update (legal / company partnership)
    const [statusTarget, setStatusTarget] = useState<any>(null);
    const [newStatus, setNewStatus] = useState('');
    const [statusNote, setStatusNote] = useState('');
    const [statusEta, setStatusEta] = useState('');

    // Mark completed / reopen
    const [completeTarget, setCompleteTarget] = useState<{ request: any; mode: 'complete' | 'reopen' } | null>(null);
    const [completeNote, setCompleteNote] = useState('');
    const [completeError, setCompleteError] = useState('');

    const fetchAll = useCallback(async (quiet = false) => {
        if (!token) return;
        quiet ? setRefreshing(true) : setLoading(true);
        const results = await Promise.allSettled(ALL_SERVICES.map((s) => loadService(s.id, token)));
        const next: Partial<Record<ServiceId, any[]>> = {};
        const failedIds: ServiceId[] = [];
        results.forEach((result, i) => {
            const id = ALL_SERVICES[i].id;
            if (result.status === 'fulfilled') next[id] = result.value;
            else {
                next[id] = [];
                failedIds.push(id);
                console.error(`Failed to load ${id}:`, result.reason);
            }
        });
        setLists(next);
        setFailed(failedIds);
        setLoading(false);
        setRefreshing(false);
    }, [token]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    const openService = (id: ServiceId) => {
        setActiveTab(id);
        setBucketFilter('all');
        setSubFilter('all');
        setSearch('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const statsById = useMemo(() => {
        const out = {} as Record<ServiceId, ReturnType<typeof countBuckets>>;
        ALL_SERVICES.forEach((s) => { out[s.id] = countBuckets(s.id, lists[s.id] || []); });
        return out;
    }, [lists]);

    const totals = useMemo(() => {
        const t = { total: 0, pending: 0, inProgress: 0, completed: 0, rejected: 0 };
        Object.values(statsById).forEach((s) => {
            t.total += s.total; t.pending += s.pending; t.inProgress += s.inProgress; t.completed += s.completed; t.rejected += s.rejected;
        });
        return t;
    }, [statsById]);

    // Breakdown of plot / flat requests by request type, e.g. "Sell plot 3"
    const subBreakdown = useCallback((id: ServiceId) => {
        const counts: Record<string, number> = {};
        (lists[id] || []).forEach((r) => {
            const key = typeKeyOf(id, r);
            if (key) counts[key] = (counts[key] || 0) + 1;
        });
        return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    }, [lists]);

    const activeService = activeTab === 'overview' ? undefined : serviceById(activeTab);
    const activeList = activeTab === 'overview' ? [] : lists[activeTab] || [];

    const visibleRequests = useMemo(() => {
        if (activeTab === 'overview') return [];
        const q = search.trim().toLowerCase();
        return activeList.filter((r) => {
            if (bucketFilter !== 'all' && bucketOf(activeTab, r) !== bucketFilter) return false;
            if (subFilter !== 'all' && typeKeyOf(activeTab, r) !== subFilter) return false;
            if (!q) return true;
            const p = personOf(activeTab, r);
            const typeKey = typeKeyOf(activeTab, r);
            return [r.caseId, p.name, p.phone, locationOf(activeTab, r), typeKey && subServiceLabel(typeKey)]
                .some((v) => v && String(v).toLowerCase().includes(q));
        });
    }, [activeTab, activeList, bucketFilter, subFilter, search]);

    const openComplete = (request: any, mode: 'complete' | 'reopen') => {
        setCompleteTarget({ request, mode });
        setCompleteNote('');
        setCompleteError('');
    };

    const submitComplete = async () => {
        if (!token || !completeTarget || activeTab === 'overview') return;
        setProcessing(true);
        setCompleteError('');
        try {
            const { request, mode } = completeTarget;
            if (mode === 'complete') {
                await requestCompletionService.complete(token, activeTab, request._id, completeNote.trim() || undefined);
            } else {
                await requestCompletionService.reopen(token, activeTab, request._id);
            }
            setCompleteTarget(null);
            await fetchAll(true);
        } catch (error: any) {
            setCompleteError(error?.response?.data?.error || 'Something went wrong. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    const statusBadge = (id: string, r: any) => {
        const bucket = bucketOf(id, r);
        const info = BUCKETS.find((b) => b.id === bucket)!;
        const Icon = info.icon;
        // Pending and rejected read the same everywhere; otherwise show the request's own stage
        const raw = id === 'agentPartner' ? r.registrationStatus : r.status;
        const text = r.soldAt ? (isRentListing(r) ? 'Rented out' : 'Sold')
            : bucket === 'rejected' && raw === 'CANCELLED' ? 'Cancelled'
            : bucket === 'pending' || bucket === 'rejected' || !raw ? info.label : toLabel(raw);
        return (
            <span className={`csa-badge csa-badge-${bucket}`}>
                <Icon size={13} />
                {text}
            </span>
        );
    };

    const handleViewRequest = (request: any) => {
        setSelectedRequest(request);
        setShowModal(true);
    };

    const handleApprovalAction = (request: any, action: 'APPROVED' | 'REJECTED') => {
        setSelectedRequest(request);
        setApprovalAction(action);
        setRejectionReason('');
        setVisibility('MEDIUM');
        setShowApprovalModal(true);
    };

    const submitApproval = async () => {
        if (!token || !selectedRequest || activeTab === 'overview') return;

        if (approvalAction === 'REJECTED' && !rejectionReason.trim()) {
            alert('Please provide a rejection reason');
            return;
        }

        setProcessing(true);
        try {
            const id = selectedRequest._id;
            const payload: any = { approvalStatus: approvalAction };
            if (approvalAction === 'REJECTED') payload.rejectionReason = rejectionReason;
            else payload.visibility = 'MEDIUM';

            let response: any;
            switch (activeTab) {
                case 'plotServices':
                case 'flatServices':
                    response = approvalAction === 'APPROVED'
                        ? { data: await adminService.approvePlot(id, visibility, token) }
                        : { data: await adminService.rejectPlot(id, rejectionReason, token) };
                    break;
                case 'partnership':
                    response = await partnershipAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'investment':
                    response = await investmentAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'nriService':
                    response = await nriServiceAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'siteVisit':
                    response = await siteVisitAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'vastuAdvisory':
                    response = await vastuAdvisoryAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'legalAssistance':
                    response = await legalAssistanceAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'agentPartner':
                    // Agent partner uses its own status field and endpoint
                    response = await agentPartnerAdminService.updateAgentStatus(token, id, {
                        status: approvalAction,
                        rejectionReason: approvalAction === 'REJECTED' ? rejectionReason : undefined,
                        adminNotes: approvalAction === 'APPROVED' ? 'Approved by admin' : undefined
                    });
                    break;
                case 'farmDevelopment':
                    response = await farmDevelopmentAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'companyPartnership':
                    response = await companyPartnershipAdminService.updateApprovalStatus(token, id, payload);
                    break;
                case 'propertyVerification':
                    response = await verificationAdminService.updateStatus(token, id, approvalAction === 'APPROVED'
                        ? { status: 'ACCEPTED' }
                        : { status: 'REJECTED', rejectionReason });
                    break;
            }

            if (response?.data?.success) {
                setShowApprovalModal(false);
                setShowModal(false);
                setSelectedRequest(null);
                await fetchAll(true);
            } else {
                alert(response?.data?.error || 'Failed to update approval status');
            }
        } catch (error: any) {
            console.error('Approval error:', error);
            alert(error?.response?.data?.error || error?.error || error?.errors?.[0]?.msg || 'Failed to update approval status');
        } finally {
            setProcessing(false);
        }
    };

    const openStatusUpdate = (request: any) => {
        setStatusTarget(request);
        setNewStatus(request.status || '');
        setStatusNote('');
        setStatusEta(request.estimatedCompletionDate ? String(request.estimatedCompletionDate).slice(0, 10) : '');
    };

    const submitStatusUpdate = async () => {
        if (!token || !statusTarget || !newStatus) return;
        setProcessing(true);
        try {
            let response: any;
            if (activeTab === 'legalAssistance') {
                response = await legalAssistanceAdminService.updateStatus(token, statusTarget._id, {
                    status: newStatus,
                    remarks: statusNote.trim() || undefined,
                    estimatedCompletionDate: statusEta || undefined
                });
            } else if (activeTab === 'companyPartnership') {
                response = await companyPartnershipAdminService.updateStatus(token, statusTarget._id, {
                    status: newStatus,
                    adminNotes: statusNote.trim() || undefined
                });
            } else if (activeTab === 'propertyVerification') {
                response = await verificationAdminService.updateStatus(token, statusTarget._id, {
                    status: newStatus,
                    remarks: statusNote.trim() || undefined
                });
            }
            if (response?.data?.success) {
                setStatusTarget(null);
                await fetchAll(true);
            } else {
                alert(response?.data?.error || 'Failed to update status');
            }
        } catch (error: any) {
            console.error('Status update error:', error);
            alert(error?.response?.data?.error || 'Failed to update status');
        } finally {
            setProcessing(false);
        }
    };

    // -----------------------------------------------------------------------
    // Overview
    // -----------------------------------------------------------------------

    const renderMiniStats = (id: ServiceId) => {
        const s = statsById[id];
        return (
            <div className="csa-mini-stats">
                {BUCKETS.slice(0, 3).map((b) => (
                    <div key={b.id} className="csa-mini-stat">
                        <span className="csa-mini-value" style={{ color: b.color }}>{s?.[b.id] ?? 0}</span>
                        <span className="csa-mini-label">{b.label}</span>
                    </div>
                ))}
            </div>
        );
    };

    const renderOverview = () => (
        <>
            <div className="csa-kpis">
                <div className="csa-kpi">
                    <div className="csa-kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}><Inbox size={22} /></div>
                    <div>
                        <div className="csa-kpi-value">{totals.total}</div>
                        <div className="csa-kpi-label">Total requests</div>
                    </div>
                </div>
                {BUCKETS.map((b) => {
                    const Icon = b.icon;
                    return (
                        <div className="csa-kpi" key={b.id}>
                            <div className="csa-kpi-icon" style={{ background: `${b.color}14`, color: b.color }}><Icon size={22} /></div>
                            <div>
                                <div className="csa-kpi-value">{totals[b.id]}</div>
                                <div className="csa-kpi-label">{b.label}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <section className="csa-section">
                <div className="csa-section-head">
                    <h2>Property services</h2>
                    <span>Plot and flat requests from customers</span>
                </div>
                <div className="csa-property-grid">
                    {PROPERTY_SERVICES.map((service) => {
                        const Icon = service.icon;
                        const s = statsById[service.id];
                        const breakdown = subBreakdown(service.id);
                        return (
                            <button
                                key={service.id}
                                className="csa-property-card"
                                style={{ ['--accent' as any]: service.color }}
                                onClick={() => openService(service.id)}
                            >
                                <div className="csa-property-top">
                                    <div className="csa-icon-tile"><Icon size={26} /></div>
                                    <div className="csa-property-title">
                                        <h3>{service.title}</h3>
                                        <p>{service.description}</p>
                                    </div>
                                    <div className="csa-property-total">
                                        <strong>{s.total}</strong>
                                        <span>requests</span>
                                    </div>
                                </div>
                                {renderMiniStats(service.id)}
                                <div className="csa-chips">
                                    {breakdown.length === 0 ? (
                                        <span className="csa-chip muted">No requests yet</span>
                                    ) : (
                                        breakdown.map(([sub, count]) => (
                                            <span key={sub} className="csa-chip">{subServiceLabel(sub)} <b>{count}</b></span>
                                        ))
                                    )}
                                </div>
                                <div className="csa-card-foot">
                                    {s.pending > 0 ? <span className="csa-attention">{s.pending} waiting for review</span> : <span className="csa-clear">All reviewed</span>}
                                    <span className="csa-open">View requests <ChevronRight size={16} /></span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className="csa-section">
                <div className="csa-section-head">
                    <h2>Other services</h2>
                    <span>Partnerships, NRI, site visits, legal and more</span>
                </div>
                <div className="csa-service-grid">
                    {OTHER_SERVICES.map((service) => {
                        const Icon = service.icon;
                        const s = statsById[service.id];
                        return (
                            <button
                                key={service.id}
                                className="csa-service-card"
                                style={{ ['--accent' as any]: service.color }}
                                onClick={() => openService(service.id)}
                            >
                                <div className="csa-service-top">
                                    <div className="csa-icon-tile small"><Icon size={22} /></div>
                                    <div className="csa-service-title">
                                        <h3>{service.title}</h3>
                                        <p>{service.description}</p>
                                    </div>
                                    {s.pending > 0 && <span className="csa-pending-pill">{s.pending} new</span>}
                                </div>
                                <div className="csa-service-total">
                                    <strong>{s.total}</strong>
                                    <span>total requests</span>
                                </div>
                                {renderMiniStats(service.id)}
                                <div className="csa-card-foot">
                                    {failed.includes(service.id) ? <span className="csa-attention">Could not load</span> : <span />}
                                    <span className="csa-open">View requests <ChevronRight size={16} /></span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>
        </>
    );

    // -----------------------------------------------------------------------
    // Request list for one service
    // -----------------------------------------------------------------------

    const renderList = () => {
        if (!activeService || activeTab === 'overview') return null;
        const Icon = activeService.icon;
        const s = statsById[activeService.id];
        const caseList = !!activeService.caseService;
        const typed = hasTypes(activeService.id);
        const subOptions = typed ? subBreakdown(activeService.id) : [];
        const statusFlow = STATUS_FLOW[activeService.id];

        return (
            <section className="csa-list" style={{ ['--accent' as any]: activeService.color }}>
                <div className="csa-list-head">
                    <button className="csa-ghost-btn" onClick={() => setActiveTab('overview')}>
                        <ArrowLeft size={16} /> All services
                    </button>
                    <div className="csa-list-title">
                        <div className="csa-icon-tile small"><Icon size={22} /></div>
                        <div>
                            <h2>{activeService.title}</h2>
                            <p>{s.total} request{s.total === 1 ? '' : 's'} · {s.pending} pending</p>
                        </div>
                    </div>
                </div>

                <div className="csa-toolbar">
                    <div className="csa-tabs" role="tablist">
                        <button className={bucketFilter === 'all' ? 'active' : ''} onClick={() => setBucketFilter('all')}>
                            All <span>{s.total}</span>
                        </button>
                        {BUCKETS.map((b) => (
                            <button key={b.id} className={bucketFilter === b.id ? 'active' : ''} onClick={() => setBucketFilter(b.id)}>
                                {b.label} <span>{s[b.id]}</span>
                            </button>
                        ))}
                    </div>
                    <div className="csa-toolbar-right">
                        {typed && (
                            <select className="csa-select" value={subFilter} onChange={(e) => setSubFilter(e.target.value)}>
                                <option value="all">{caseList ? 'All request types' : 'All service types'}</option>
                                {subOptions.map(([sub, count]) => (
                                    <option key={sub} value={sub}>{subServiceLabel(sub)} ({count})</option>
                                ))}
                            </select>
                        )}
                        <label className="csa-search">
                            <Search size={16} />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search case ID, name, phone, location"
                            />
                        </label>
                    </div>
                </div>

                {loading ? (
                    <div className="csa-empty"><Loader size={28} className="csa-spin" /><p>Loading requests…</p></div>
                ) : visibleRequests.length === 0 ? (
                    <div className="csa-empty">
                        <Inbox size={40} />
                        <p>{activeList.length === 0 ? 'No requests yet for this service.' : 'No requests match these filters.'}</p>
                    </div>
                ) : (
                    <div className="csa-table-wrap">
                        <table className="csa-table">
                            <thead>
                                <tr>
                                    <th>Case</th>
                                    {typed && <th>{caseList ? 'Request type' : 'Service'}</th>}
                                    <th>Customer</th>
                                    <th>Location</th>
                                    <th>Status</th>
                                    <th className="csa-actions-col">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleRequests.map((request) => {
                                    const person = personOf(activeService.id, request);
                                    const pending = bucketOf(activeService.id, request) === 'pending';
                                    const photos = caseList ? (request.uploadedDocuments || []).filter((d: any) => d.mimetype?.startsWith('image/')).length : 0;
                                    return (
                                        <tr key={request._id}>
                                            <td data-label="Case">
                                                <div className="csa-case-cell">
                                                    <span className="csa-case-id">{request.caseId || '—'}</span>
                                                    <span className="csa-date">{formatDate(request.createdAt)}</span>
                                                </div>
                                            </td>
                                            {typed && (
                                                <td data-label="Request type">
                                                    <span className="csa-type">{subServiceLabel(typeKeyOf(activeService.id, request))}</span>
                                                    {photos > 0 && <span className="csa-photo-count"><ImageIcon size={12} /> {photos}</span>}
                                                </td>
                                            )}
                                            <td data-label="Customer">
                                                <div className="csa-person">
                                                    <strong>{person.name || 'N/A'}</strong>
                                                    <span>{person.phone || '—'}</span>
                                                </div>
                                            </td>
                                            <td data-label="Location">{locationOf(activeService.id, request) || '—'}</td>
                                            <td data-label="Status">{statusBadge(activeService.id, request)}</td>
                                            <td className="csa-actions-col">
                                                <div className="csa-actions">
                                                    <button className="csa-act view" onClick={() => handleViewRequest(request)} title="View details">
                                                        <Eye size={15} /> View
                                                    </button>
                                                    {caseList && (
                                                        <button className="csa-act edit" onClick={() => setEditRequest(request)} title="Edit request" aria-label="Edit request">
                                                            <Pencil size={15} />
                                                        </button>
                                                    )}
                                                    {statusFlow && !pending && (
                                                        <button className="csa-act edit" onClick={() => openStatusUpdate(request)} title="Update status" aria-label="Update status">
                                                            <ListChecks size={15} />
                                                        </button>
                                                    )}
                                                    {canComplete(activeService.id, request) && (
                                                        <button className="csa-act complete" onClick={() => openComplete(request, 'complete')} title="Mark as completed" aria-label="Mark as completed">
                                                            <CheckCheck size={15} /> Complete
                                                        </button>
                                                    )}
                                                    {pending && (
                                                        <>
                                                            <button className="csa-act approve" onClick={() => handleApprovalAction(request, 'APPROVED')} title="Approve" aria-label="Approve">
                                                                <ThumbsUp size={15} />
                                                            </button>
                                                            <button className="csa-act reject" onClick={() => handleApprovalAction(request, 'REJECTED')} title="Reject" aria-label="Reject">
                                                                <ThumbsDown size={15} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        );
    };

    const selectedIsCase = activeTab !== 'overview' && isCase(activeTab);
    const selectedPhotos = selectedIsCase ? (selectedRequest?.uploadedDocuments || []).length : 0;

    return (
        <div className="comprehensive-admin-page">
            <header className="csa-header">
                <div>
                    <button className="csa-ghost-btn" onClick={() => navigate('/admin/dashboard')}>
                        <ArrowLeft size={16} /> Back to Dashboard
                    </button>
                    <h1>Comprehensive Services</h1>
                    <p>Every customer request across plots, flats and all other services</p>
                </div>
                <button className="csa-refresh" onClick={() => fetchAll(true)} disabled={loading || refreshing}>
                    <RefreshCw size={16} className={refreshing ? 'csa-spin' : ''} />
                    {refreshing ? 'Refreshing…' : 'Refresh'}
                </button>
            </header>

            {loading && activeTab === 'overview' ? (
                <div className="csa-empty"><Loader size={28} className="csa-spin" /><p>Loading services…</p></div>
            ) : activeTab === 'overview' ? renderOverview() : renderList()}

            {/* Approval / rejection modal */}
            {showApprovalModal && selectedRequest && (
                <div className="modal-overlay" onClick={() => !processing && setShowApprovalModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{approvalAction === 'APPROVED' ? 'Approve request' : 'Reject request'}</h3>
                            <button className="close-btn" onClick={() => setShowApprovalModal(false)}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="csa-approve-summary">
                                <span className="csa-case-id">{selectedRequest.caseId}</span>
                                {selectedIsCase && <span className="csa-type">{subServiceLabel(selectedRequest.subService)}</span>}
                                <span>{personOf(activeTab, selectedRequest).name || 'N/A'}</span>
                            </div>

                            {approvalAction === 'REJECTED' && (
                                <div className="form-group">
                                    <label>Rejection reason *</label>
                                    <textarea
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        placeholder="Tell the customer why this request was rejected…"
                                        rows={4}
                                        required
                                    />
                                </div>
                            )}

                            {approvalAction === 'APPROVED' && selectedIsCase && (
                                <div className="form-group">
                                    <label>How much should the public listing show?</label>
                                    <div className="csa-visibility">
                                        {([
                                            ['LOW', 'Area and city only'],
                                            ['MEDIUM', 'Adds details and photos'],
                                            ['HIGH', 'Adds the price too']
                                        ] as [Visibility, string][]).map(([value, text]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                className={visibility === value ? 'active' : ''}
                                                onClick={() => setVisibility(value)}
                                            >
                                                <strong>{toLabel(value)}</strong>
                                                <span>{text}</span>
                                            </button>
                                        ))}
                                    </div>
                                    <p className="csa-hint">The owner's name, phone and email are never shown publicly.</p>
                                </div>
                            )}

                            {approvalAction === 'APPROVED' && !selectedIsCase && (
                                <div className="approval-note">
                                    <CheckCircle size={20} color="#16a34a" />
                                    <p>This request will be approved and moved to In progress.</p>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowApprovalModal(false)} disabled={processing}>
                                Cancel
                            </button>
                            <button
                                className={approvalAction === 'APPROVED' ? 'btn-success' : 'btn-danger'}
                                onClick={submitApproval}
                                disabled={processing}
                            >
                                {processing ? 'Saving…' : approvalAction === 'APPROVED' ? 'Approve' : 'Reject'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Details modal */}
            {showModal && selectedRequest && activeTab !== 'overview' && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{selectedRequest.caseId || 'Request'} · {activeService?.title}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="csa-detail-top">
                                {statusBadge(activeTab, selectedRequest)}
                                {typeKeyOf(activeTab, selectedRequest) && <span className="csa-type">{subServiceLabel(typeKeyOf(activeTab, selectedRequest))}</span>}
                                {selectedIsCase && selectedRequest.visibility && <span className="csa-chip">Visibility <b>{toLabel(selectedRequest.visibility)}</b></span>}
                                {selectedIsCase && selectedRequest.isPublicListing && <span className="csa-chip">Listed publicly</span>}
                                {selectedPhotos > 0 && <span className="csa-chip"><ImageIcon size={12} /> {selectedPhotos} file{selectedPhotos === 1 ? '' : 's'} attached</span>}
                            </div>

                            <div className="detail-section">
                                <h4>Account</h4>
                                <p><strong>Name:</strong> {selectedRequest.customerId?.fullName || 'N/A'}</p>
                                <p><strong>Email:</strong> {selectedRequest.customerId?.email || 'N/A'}</p>
                                <p><strong>Phone:</strong> {selectedRequest.customerId?.phoneNumber || 'N/A'}</p>
                            </div>

                            <div className="detail-section">
                                <h4>Submitted details</h4>
                                <SubmittedDetails request={selectedIsCase ? selectedRequest.requestData || {} : selectedRequest} />
                            </div>

                            <div className="detail-section">
                                <h4>Dates</h4>
                                <p><strong>Received:</strong> {new Date(selectedRequest.createdAt).toLocaleString('en-IN')}</p>
                                <p><strong>Last updated:</strong> {new Date(selectedRequest.updatedAt).toLocaleString('en-IN')}</p>
                            </div>

                            {(selectedRequest.completedAt || selectedRequest.soldAt) && (
                                <div className="detail-section csa-completed-info">
                                    <h4>{selectedRequest.soldAt ? (isRentListing(selectedRequest) ? 'Rented out' : 'Sold') : 'Completed'}</h4>
                                    {selectedRequest.soldTo?.customerName && (
                                        <p><strong>{isRentListing(selectedRequest) ? 'Tenant' : 'Buyer'}:</strong> {selectedRequest.soldTo.customerName} {selectedRequest.soldTo.leadId && <span className="csa-case-id">{selectedRequest.soldTo.leadId}</span>}</p>
                                    )}
                                    <p><strong>On:</strong> {new Date(selectedRequest.soldAt || selectedRequest.completedAt).toLocaleString('en-IN')}</p>
                                    {selectedRequest.completionNote && <p><strong>Note:</strong> {selectedRequest.completionNote}</p>}
                                </div>
                            )}

                            {selectedRequest.rejectionReason && (
                                <div className="detail-section rejection-reason">
                                    <h4>Rejection reason</h4>
                                    <p>{selectedRequest.rejectionReason}</p>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            {selectedIsCase && (
                                <button className="btn-secondary" onClick={() => { setShowModal(false); setEditRequest(selectedRequest); }}>
                                    <Pencil size={16} /> Edit
                                </button>
                            )}
                            {STATUS_FLOW[activeTab] && bucketOf(activeTab, selectedRequest) !== 'pending' && (
                                <button className="btn-secondary" onClick={() => { setShowModal(false); openStatusUpdate(selectedRequest); }}>
                                    <ListChecks size={16} /> Update status
                                </button>
                            )}
                            {canComplete(activeTab, selectedRequest) && (
                                <button className="btn-success" onClick={() => { setShowModal(false); openComplete(selectedRequest, 'complete'); }}>
                                    <CheckCheck size={16} /> Mark completed
                                </button>
                            )}
                            {canReopen(activeTab, selectedRequest) && (
                                <button className="btn-secondary" onClick={() => { setShowModal(false); openComplete(selectedRequest, 'reopen'); }}>
                                    <RotateCcw size={16} /> Reopen
                                </button>
                            )}
                            {bucketOf(activeTab, selectedRequest) === 'pending' && (
                                <>
                                    <button className="btn-success" onClick={() => { setShowModal(false); handleApprovalAction(selectedRequest, 'APPROVED'); }}>
                                        <ThumbsUp size={16} /> Approve
                                    </button>
                                    <button className="btn-danger" onClick={() => { setShowModal(false); handleApprovalAction(selectedRequest, 'REJECTED'); }}>
                                        <ThumbsDown size={16} /> Reject
                                    </button>
                                </>
                            )}
                            <button className="btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Status update modal (legal / company partnership / property verification) */}
            {completeTarget && activeTab !== 'overview' && (
                <div className="modal-overlay" onClick={() => !processing && setCompleteTarget(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{completeTarget.mode === 'complete' ? 'Mark request as completed' : 'Reopen request'}</h3>
                            <button className="close-btn" onClick={() => setCompleteTarget(null)} disabled={processing}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="csa-approve-summary">
                                <span className="csa-case-id">{completeTarget.request.caseId || '—'}</span>
                                {typeKeyOf(activeTab, completeTarget.request) && <span className="csa-type">{subServiceLabel(typeKeyOf(activeTab, completeTarget.request))}</span>}
                                <span>{personOf(activeTab, completeTarget.request).name || 'N/A'}</span>
                            </div>
                            {completeTarget.mode === 'complete' ? (
                                <>
                                    <p className="csa-complete-text">
                                        The customer will see this request as <b>Completed</b> in their requests.
                                        {isCase(activeTab) && completeTarget.request.isPublicListing && ' It will also be removed from Available Properties.'}
                                    </p>
                                    {isCase(activeTab) && ['SELL_PLOT', 'SOLE_SELLING', 'FLAT_SALE', 'EXCLUSIVE_SALE', 'FLAT_RENT_LANDLORD', 'LEASE_PLOT'].includes(completeTarget.request.subService) && (
                                        <p className="csa-complete-hint">
                                            Sold to someone who showed interest? Use <b>Sold</b> on the interested users page instead, so the buyer is recorded.
                                        </p>
                                    )}
                                    <div className="form-group">
                                        <label htmlFor="csa-complete-note">Internal note (optional, not shown to the customer)</label>
                                        <textarea
                                            id="csa-complete-note"
                                            rows={3}
                                            maxLength={500}
                                            value={completeNote}
                                            onChange={(e) => setCompleteNote(e.target.value)}
                                            placeholder="e.g. Report handed over on site"
                                        />
                                    </div>
                                </>
                            ) : (
                                <p className="csa-complete-text">This puts the request back to the stage it was in before it was marked completed.</p>
                            )}
                            {completeError && <p className="csa-complete-error">{completeError}</p>}
                        </div>
                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setCompleteTarget(null)} disabled={processing}>Cancel</button>
                            <button className={completeTarget.mode === 'complete' ? 'btn-success' : 'btn-secondary'} onClick={submitComplete} disabled={processing}>
                                {completeTarget.mode === 'complete' ? <CheckCheck size={16} /> : <RotateCcw size={16} />}
                                {processing ? 'Saving…' : completeTarget.mode === 'complete' ? 'Mark completed' : 'Reopen'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {statusTarget && activeTab !== 'overview' && STATUS_FLOW[activeTab] && (
                <div className="modal-overlay" onClick={() => !processing && setStatusTarget(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Update status</h3>
                            <button className="close-btn" onClick={() => setStatusTarget(null)}>
                                <CloseIcon size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="csa-approve-summary">
                                <span className="csa-case-id">{statusTarget.caseId}</span>
                                {typeKeyOf(activeTab, statusTarget) && <span className="csa-type">{subServiceLabel(typeKeyOf(activeTab, statusTarget))}</span>}
                                <span>{personOf(activeTab, statusTarget).name || 'N/A'}</span>
                            </div>
                            <div className="form-group">
                                <label>New status</label>
                                <select className="csa-select csa-full" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                                    {!STATUS_FLOW[activeTab]!.includes(statusTarget.status) && statusTarget.status && (
                                        <option value={statusTarget.status}>{toLabel(statusTarget.status)} (current)</option>
                                    )}
                                    {STATUS_FLOW[activeTab]!.map((s) => (
                                        <option key={s} value={s}>{toLabel(s)}{s === statusTarget.status ? ' (current)' : ''}</option>
                                    ))}
                                </select>
                            </div>
                            {activeTab === 'legalAssistance' && (
                                <div className="form-group">
                                    <label>Expected completion date (optional)</label>
                                    <input type="date" className="csa-select csa-full" value={statusEta} onChange={(e) => setStatusEta(e.target.value)} />
                                </div>
                            )}
                            <div className="form-group">
                                <label>Note (optional)</label>
                                <textarea
                                    value={statusNote}
                                    onChange={(e) => setStatusNote(e.target.value)}
                                    placeholder="What changed? This is saved with the request."
                                    rows={3}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setStatusTarget(null)} disabled={processing}>Cancel</button>
                            <button className="btn-success" onClick={submitStatusUpdate} disabled={processing || !newStatus || newStatus === statusTarget.status}>
                                {processing ? 'Saving…' : 'Save status'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit plot / flat request (same editor as the Cases page) */}
            {editRequest && token && (
                <EditRequestModal
                    request={editRequest}
                    token={token}
                    onClose={() => setEditRequest(null)}
                    onSaved={() => { setEditRequest(null); fetchAll(true); }}
                />
            )}
        </div>
    );
};

export default ComprehensiveServicesAdmin;
