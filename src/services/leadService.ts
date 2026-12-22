import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token') || '';
};

// Create axios instance with auth
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ==================== USER SIDE APIs ====================

export const submitPlotInterest = async (plotId: string, qualificationData?: {
  budget: string;
  buyingTimeline: string;
  paymentMethod: string;
  preferredVisitDate: string;
}) => {
  const payload: any = { plotId };
  if (qualificationData) {
    payload.qualificationData = qualificationData;
  }
  const response = await apiClient.post('/plot-interests', payload);
  return response.data;
};

export const getMyInterests = async () => {
  const response = await apiClient.get('/plot-interests/my-interests');
  return response.data;
};

export const checkInterest = async (plotId: string) => {
  const response = await apiClient.get(`/plot-interests/check/${plotId}`);
  return response.data;
};

// ==================== ADMIN SIDE APIs ====================

// Get all leads with filters
export const getAllLeads = async (filters?: {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  plotId?: string;
  assignedTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}) => {
  const params = new URLSearchParams();
  if (filters?.page) params.append('page', filters.page.toString());
  if (filters?.limit) params.append('limit', filters.limit.toString());
  if (filters?.status) params.append('status', filters.status);
  if (filters?.priority) params.append('priority', filters.priority);
  if (filters?.plotId) params.append('plotId', filters.plotId);
  if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
  if (filters?.search) params.append('search', filters.search);
  if (filters?.sortBy) params.append('sortBy', filters.sortBy);
  if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);

  const response = await apiClient.get(`/admin/leads?${params.toString()}`);
  return response.data;
};

// Get single lead by ID
export const getLeadById = async (leadId: string) => {
  const response = await apiClient.get(`/admin/leads/${leadId}`);
  return response.data;
};

// Get leads for specific plot
export const getLeadsByPlot = async (plotId: string) => {
  const response = await apiClient.get(`/admin/leads/plot/${plotId}`);
  return response.data;
};

// Update lead status
export const updateLeadStatus = async (leadId: string, status: string, notes?: string) => {
  const response = await apiClient.put(`/admin/leads/${leadId}/status`, { status, notes });
  return response.data;
};

// Update lead priority
export const updateLeadPriority = async (leadId: string, priority: string) => {
  const response = await apiClient.put(`/admin/leads/${leadId}/priority`, { priority });
  return response.data;
};

// Assign lead to staff
export const assignLead = async (leadId: string, staffId: string) => {
  const response = await apiClient.put(`/admin/leads/${leadId}/assign`, { assignedTo: staffId });
  return response.data;
};

// ==================== LEAD NOTES APIs ====================

export const addLeadNote = async (leadId: string, noteData: {
  noteType: string;
  description: string;
  outcome?: string;
}) => {
  const response = await apiClient.post(`/admin/leads/${leadId}/notes`, noteData);
  return response.data;
};

export const getLeadNotes = async (leadId: string) => {
  const response = await apiClient.get(`/admin/leads/${leadId}/notes`);
  return response.data;
};

export const deleteLeadNote = async (leadId: string, noteId: string) => {
  const response = await apiClient.delete(`/admin/leads/${leadId}/notes/${noteId}`);
  return response.data;
};

// ==================== ANALYTICS APIs ====================

export const getDashboardOverview = async () => {
  const response = await apiClient.get('/admin/leads/analytics/overview');
  return response.data;
};

export const getPlotWiseAnalytics = async () => {
  const response = await apiClient.get('/admin/leads/analytics/plot-wise');
  return response.data;
};

export const getConversionFunnel = async () => {
  const response = await apiClient.get('/admin/leads/analytics/conversion-funnel');
  return response.data;
};

export const getEnquiryTrends = async (months: number = 6) => {
  const response = await apiClient.get(`/admin/leads/analytics/enquiry-trends?months=${months}`);
  return response.data;
};

export const getStaffPerformance = async () => {
  const response = await apiClient.get('/admin/leads/analytics/staff-performance');
  return response.data;
};

export const leadService = {
  // User APIs
  submitPlotInterest,
  getMyInterests,
  checkInterest,

  // Admin Lead APIs
  getAllLeads,
  getLeadById,
  getLeadsByPlot,
  updateLeadStatus,
  updateLeadPriority,
  assignLead,

  // Notes APIs
  addLeadNote,
  getLeadNotes,
  deleteLeadNote,

  // Analytics APIs
  getDashboardOverview,
  getPlotWiseAnalytics,
  getConversionFunnel,
  getEnquiryTrends,
  getStaffPerformance,
};

export default leadService;
