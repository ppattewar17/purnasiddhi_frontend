// Shared types and formatters for the Interested Plot Users admin pages

export interface PlotSummary {
  _id: string;
  caseId: string | null;
  name: string;
  propertyType?: string;
  service?: string;
  subService?: string;
  address?: string | null;
  area?: string | null;
  city?: string | null;
  size?: string | null;
  price?: string | number | null;
  category?: 'PLOT' | 'FLAT';
  listingType?: 'SALE' | 'RENT' | null;
  bhkType?: string | null;
  furnishingStatus?: string | null;
  floor?: string | number | null;
  photoCount?: number;
  status?: string;
  soldAt?: string | null;
  soldTo?: { interestId?: string; leadId?: string; customerName?: string } | null;
}

/** "Sold", "Rented out" or "Leased", depending on the listing */
export const saleWord = (plot?: Pick<PlotSummary, 'listingType' | 'subService'> | null) =>
  plot?.listingType === 'RENT' ? 'Rented out' : plot?.subService === 'LEASE_PLOT' ? 'Leased' : 'Sold';

// "Plot", "Flat · For Sale" or "Flat · For Rent"
export const propertyKindLabel = (plot?: Pick<PlotSummary, 'category' | 'listingType'> | null) => {
  if (plot?.category !== 'FLAT') return 'Plot';
  return plot.listingType === 'RENT' ? 'Flat · For Rent' : 'Flat · For Sale';
};

export interface SortingCounts {
  genuine: number;
  pending: number;
  maybe: number;
  notInterested: number;
}

export interface QualificationData {
  budget?: string;
  buyingTimeline?: string;
  paymentMethod?: string;
  preferredVisitDate?: string;
}

export interface PlotInterestLead {
  _id: string;
  leadId: string;
  customerId: {
    _id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
  } | null;
  status: string;
  priority: string;
  sortingStatus: string;
  contactStatus?: string;
  leadScore: number;
  isQualified: boolean;
  qualificationData?: QualificationData;
  metadata?: {
    customerBudget?: string;
    customerRequirements?: string;
    preferredContactTime?: string;
  };
  source?: string;
  createdAt: string;
  updatedAt?: string;
  lastContactedAt?: string;
  lastCallResult?: string;
  lastCallDate?: string;
  lastCallNote?: string;
  totalCallsAttempted?: number;
}

export const SORTING_STATUSES = ['PENDING', 'GENUINE', 'MAYBE', 'NOT_INTERESTED'] as const;

export const getSortingStatusBadge = (sortingStatus: string) => {
  const badges: { [key: string]: { text: string; color: string; bg: string } } = {
    PENDING: { text: 'Pending Review', color: '#f59e0b', bg: '#fef3c7' },
    GENUINE: { text: 'Genuine', color: '#10b981', bg: '#d1fae5' },
    MAYBE: { text: 'Maybe', color: '#3b82f6', bg: '#dbeafe' },
    NOT_INTERESTED: { text: 'Not Interested', color: '#ef4444', bg: '#fee2e2' }
  };
  return badges[sortingStatus] || { text: sortingStatus, color: '#6b7280', bg: '#f3f4f6' };
};

export const formatBudget = (budget?: string) => {
  if (!budget) return 'N/A';
  const mapping: { [key: string]: string } = {
    '10L-30L': '₹10L-₹30L',
    '30L-50L': '₹30L-₹50L',
    '50L-1CR': '₹50L-₹1Cr',
    '1CR+': '₹1Cr+'
  };
  return mapping[budget] || budget;
};

export const formatTimeline = (timeline?: string) => {
  if (!timeline) return 'N/A';
  const mapping: { [key: string]: string } = {
    IMMEDIATE: 'Immediate',
    '1-3_MONTHS': '1-3 Months',
    '3-6_MONTHS': '3-6 Months',
    '6+_MONTHS': '6+ Months'
  };
  return mapping[timeline] || timeline;
};

export const formatPayment = (payment?: string) => {
  if (!payment) return 'N/A';
  return payment.charAt(0) + payment.slice(1).toLowerCase();
};

export const formatDateTime = (value?: string) => {
  if (!value) return 'N/A';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('en-IN') : 'N/A';

export const formatPrice = (price?: string | number | null) => {
  if (price === null || price === undefined || price === '') return 'N/A';
  const numeric = Number(price);
  if (!Number.isNaN(numeric) && String(price).trim() !== '') {
    return `₹${numeric.toLocaleString('en-IN')}`;
  }
  return String(price);
};

export const formatLabel = (value?: string) =>
  value ? value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : 'N/A';

export const getApiErrorMessage = (error: any, fallback: string) =>
  error?.response?.data?.error || error?.response?.data?.message || fallback;
