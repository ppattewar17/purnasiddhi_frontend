import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export type RequestBucket = 'pending' | 'inProgress' | 'completed' | 'rejected';

export type RequestServiceId =
    | 'plot'
    | 'flat'
    | 'partnership'
    | 'investment'
    | 'nri'
    | 'siteVisit'
    | 'vastu'
    | 'legal'
    | 'farm'
    | 'company'
    | 'verification'
    | 'agent';

/** One customer request, whatever service it came from */
export interface MyRequest {
    id: string;
    caseId?: string;
    serviceId: RequestServiceId;
    /** Raw request type, e.g. BUY_PLOT, TITLE_CLEARANCE */
    typeKey?: string;
    /** Raw status as stored (status, caseStatus or registrationStatus) */
    status?: string;
    approvalStatus?: string;
    visibility?: string;
    bucket: RequestBucket;
    /** 0 submitted, 1 approved, 2 in progress, 3 completed */
    step: number;
    rejectionReason?: string;
    /** Plot / flat listing sold or rented out through us */
    soldAt?: string;
    location?: string;
    createdAt: string;
    updatedAt?: string;
    metadata?: { location?: string; plotSize?: string; budget?: string; propertyType?: string };
}

const VERIFICATION_NEW = ['DRAFT', 'SUBMITTED', 'PAYMENT_PENDING', 'PAYMENT_CONFIRMED', 'UNDER_INITIAL_REVIEW'];
const VERIFICATION_DONE = ['DELIVERED', 'CLOSED'];
// Statuses that only mean "received / being looked at"
const EARLY_STATUSES = ['PENDING', 'SUBMITTED', 'NEW', 'UNDER_REVIEW', 'APPROVED', 'ACCEPTED'];

/** Status group and progress step, using the same rules as the admin panel */
const progressOf = (serviceId: RequestServiceId, r: any): { bucket: RequestBucket; step: number } => {
    if (serviceId === 'agent') {
        const s = r.registrationStatus;
        if (s === 'APPROVED') return { bucket: 'completed', step: 3 };
        if (s === 'REJECTED') return { bucket: 'rejected', step: 0 };
        return s === 'PENDING' || !s ? { bucket: 'pending', step: 0 } : { bucket: 'inProgress', step: 2 };
    }
    if (serviceId === 'verification') {
        const s = r.caseStatus;
        if (s === 'REJECTED' || s === 'CANCELLED') return { bucket: 'rejected', step: 0 };
        if (VERIFICATION_DONE.includes(s)) return { bucket: 'completed', step: 3 };
        if (!s || VERIFICATION_NEW.includes(s)) return { bucket: 'pending', step: 0 };
        return { bucket: 'inProgress', step: s === 'ACCEPTED' ? 1 : 2 };
    }
    if (r.approvalStatus === 'REJECTED' || r.status === 'REJECTED' || r.status === 'CANCELLED') return { bucket: 'rejected', step: 0 };
    if (r.status === 'COMPLETED') return { bucket: 'completed', step: 3 };
    if (r.approvalStatus === 'APPROVED' || r.status === 'IN_PROGRESS') {
        return { bucket: 'inProgress', step: EARLY_STATUSES.includes(r.status) ? 1 : 2 };
    }
    return { bucket: 'pending', step: 0 };
};

const first = (value: any) => (Array.isArray(value) ? value[0] : value);

const verificationPlace = (r: any) => {
    const l = r.propertyDetails?.location || {};
    return [l.village || l.locality, l.taluka, l.district].filter(Boolean).join(', ') || undefined;
};

const caseLocation = (r: any) => {
    const d = r.requestData || {};
    return d.locality || d.location || d.propertyLocation || d.preferredLocation || r.metadata?.location;
};

const build = (serviceId: RequestServiceId, r: any, typeKey?: string, location?: string): MyRequest => ({
    id: r._id,
    caseId: r.caseId,
    serviceId,
    typeKey,
    status: serviceId === 'verification' ? r.caseStatus : serviceId === 'agent' ? r.registrationStatus : r.status,
    approvalStatus: r.approvalStatus,
    visibility: r.visibility,
    rejectionReason: r.rejectionReason || (serviceId === 'agent' && r.registrationStatus === 'REJECTED' ? r.adminNotes : undefined),
    soldAt: r.soldAt || undefined,
    location: location || undefined,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    metadata: r.metadata,
    ...progressOf(serviceId, r)
});

/** Each service lists "my requests" at its own address, under its own key */
const SOURCES: { url: string; read: (body: any) => MyRequest[] }[] = [
    {
        // Plot and flat requests are both stored as cases
        url: '/plot-services/my-cases',
        read: (b) => (b?.data?.cases || []).map((r: any) =>
            build(r.service === 'FLAT_SERVICES' ? 'flat' : 'plot', r, r.subService, caseLocation(r)))
    },
    {
        url: '/partnership/my-partnerships',
        read: (b) => (b?.data?.partnerships || []).map((r: any) =>
            build('partnership', r, r.partnershipType || r.sellingTerms?.sellingType, r.propertyDetails?.location))
    },
    {
        url: '/investment/my-investments',
        read: (b) => (b?.data?.investments || []).map((r: any) =>
            build('investment', r, r.serviceCategory || r.investmentType, first(r.projectPreferences?.preferredLocations) || r.projectDetails?.location))
    },
    {
        url: '/nri-service/my-services',
        read: (b) => (b?.data?.nriServices || []).map((r: any) =>
            build('nri', r, first(r.serviceTypes), r.propertyDetails?.propertyLocation || r.propertyDetails?.location))
    },
    {
        url: '/site-visit/my-visits',
        read: (b) => (b?.data?.siteVisits || []).map((r: any) =>
            build('siteVisit', r, r.visitType, r.siteDetails?.location || r.siteDetails?.address))
    },
    {
        url: '/vastu-advisory/my-advisories',
        read: (b) => (b?.data?.advisories || []).map((r: any) =>
            build('vastu', r, r.advisoryType || first(r.serviceTypes), r.propertyInfo?.location || r.propertyDetails?.location))
    },
    {
        url: '/legal-assistance/my-requests',
        read: (b) => (b?.data?.requests || []).map((r: any) =>
            build('legal', r, r.serviceType, r.propertyDetails?.location || r.propertyDetails?.cityTownVillage))
    },
    {
        url: '/farm-development/my-projects',
        read: (b) => (b?.data?.farmDevelopments || []).map((r: any) =>
            build('farm', r, first(r.servicesRequired)?.serviceName, r.farmDetails?.location))
    },
    {
        url: '/company-partnership/my-requests',
        read: (b) => (b?.data?.requests || []).map((r: any) =>
            build('company', r, r.partnershipType, r.propertyDetails?.location))
    },
    {
        url: '/verification/cases?limit=100',
        read: (b) => (b?.data?.cases || []).map((r: any) =>
            build('verification', r, r.propertyDetails?.propertyType, verificationPlace(r)))
    },
    {
        // Agent registration: one profile, or 404 when the customer never registered
        url: '/agent-partner/profile',
        read: (b) => {
            const agent = b?.data?.agent || b?.data;
            return agent && agent._id ? [build('agent', agent, agent.agentType, first(agent.operatingAreas))] : [];
        }
    }
];

/**
 * Load every request the signed-in customer has made, newest first.
 * A service that fails to load is skipped (and reported in `failed`) so one bad
 * service never hides the rest.
 */
export const loadMyRequests = async (token: string): Promise<{ requests: MyRequest[]; failed: number }> => {
    const headers = { Authorization: `Bearer ${token}` };
    const results = await Promise.allSettled(SOURCES.map((s) => axios.get(`${API_URL}${s.url}`, { headers })));

    let failed = 0;
    const requests: MyRequest[] = [];
    results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
            requests.push(...SOURCES[i].read(result.value.data));
        } else if (!(SOURCES[i].url === '/agent-partner/profile' && result.reason?.response?.status === 404)) {
            failed++;
        }
    });

    requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { requests, failed };
};
