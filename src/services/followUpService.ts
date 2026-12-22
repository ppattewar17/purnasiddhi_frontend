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

// ==================== FOLLOW-UP TICKET APIs ====================

// Create a new follow-up ticket
export const createFollowUpTicket = async (ticketData: {
  leadId: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string;
  assignedTo?: string;
  relatedMeeting?: string;
}) => {
  const response = await apiClient.post('/admin/followups', ticketData);
  return response.data;
};

// Get all follow-up tickets with filters
export const getAllFollowUpTickets = async (filters?: {
  status?: string;
  priority?: string;
  assignedTo?: string;
  dueDate?: string;
}) => {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.priority) params.append('priority', filters.priority);
  if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
  if (filters?.dueDate) params.append('dueDate', filters.dueDate);

  const response = await apiClient.get(`/admin/followups?${params.toString()}`);
  return response.data;
};

// Get overdue tickets
export const getOverdueTickets = async () => {
  const response = await apiClient.get('/admin/followups/overdue');
  return response.data;
};

// Get single ticket by ID
export const getFollowUpTicketById = async (ticketId: string) => {
  const response = await apiClient.get(`/admin/followups/${ticketId}`);
  return response.data;
};

// Update follow-up ticket
export const updateFollowUpTicket = async (ticketId: string, updateData: {
  title?: string;
  description?: string;
  priority?: string;
  dueDate?: string;
  assignedTo?: string;
}) => {
  const response = await apiClient.put(`/admin/followups/${ticketId}`, updateData);
  return response.data;
};

// Complete follow-up ticket
export const completeFollowUpTicket = async (ticketId: string, resolutionNotes: string) => {
  const response = await apiClient.put(`/admin/followups/${ticketId}/complete`, { resolutionNotes });
  return response.data;
};

// Cancel follow-up ticket
export const cancelFollowUpTicket = async (ticketId: string, reason: string) => {
  const response = await apiClient.put(`/admin/followups/${ticketId}/cancel`, { reason });
  return response.data;
};

// Delete follow-up ticket
export const deleteFollowUpTicket = async (ticketId: string) => {
  const response = await apiClient.delete(`/admin/followups/${ticketId}`);
  return response.data;
};

export const followUpService = {
  createFollowUpTicket,
  getAllFollowUpTickets,
  getOverdueTickets,
  getFollowUpTicketById,
  updateFollowUpTicket,
  completeFollowUpTicket,
  cancelFollowUpTicket,
  deleteFollowUpTicket,
};

export default followUpService;
