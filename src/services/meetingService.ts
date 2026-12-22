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

// ==================== MEETING APIs ====================

// Create a new meeting
export const createMeeting = async (meetingData: {
  leadId: string;
  meetingType: string;
  meetingDate: string;
  meetingTime: string;
  location?: string;
  description?: string;
  assignedTo?: string;
  reminderBefore?: number;
}) => {
  const response = await apiClient.post('/admin/meetings', meetingData);
  return response.data;
};

// Get all meetings with filters
export const getAllMeetings = async (filters?: {
  status?: string;
  meetingType?: string;
  startDate?: string;
  endDate?: string;
  assignedTo?: string;
  limit?: number;
}) => {
  const params = new URLSearchParams();
  if (filters?.limit) params.append('limit', String(filters.limit));
  if (filters?.status) params.append('status', filters.status);
  if (filters?.meetingType) params.append('meetingType', filters.meetingType);
  if (filters?.startDate) params.append('startDate', filters.startDate);
  if (filters?.endDate) params.append('endDate', filters.endDate);
  if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);

  const response = await apiClient.get(`/admin/meetings?${params.toString()}`);
  return response.data;
};

// Get today's meetings
export const getTodaysMeetings = async () => {
  const response = await apiClient.get('/admin/meetings/today');
  return response.data;
};

// Get upcoming meetings
export const getUpcomingMeetings = async (limit: number = 10) => {
  const response = await apiClient.get(`/admin/meetings/upcoming?limit=${limit}`);
  return response.data;
};

// Get single meeting by ID
export const getMeetingById = async (meetingId: string) => {
  const response = await apiClient.get(`/admin/meetings/${meetingId}`);
  return response.data;
};

// Update meeting
export const updateMeeting = async (meetingId: string, updateData: {
  meetingDate?: string;
  meetingTime?: string;
  location?: string;
  description?: string;
  assignedTo?: string;
}) => {
  const response = await apiClient.put(`/admin/meetings/${meetingId}`, updateData);
  return response.data;
};

// Complete meeting (backend: PATCH /admin/meetings/:id/complete)
export const completeMeeting = async (meetingId: string, outcome?: string, outcomeRemarks?: string) => {
  const response = await apiClient.patch(`/admin/meetings/${meetingId}/complete`, { outcome, outcomeRemarks });
  return response.data;
};

// Cancel meeting (backend: DELETE /admin/meetings/:id marks it CANCELLED)
export const cancelMeeting = async (meetingId: string) => {
  const response = await apiClient.delete(`/admin/meetings/${meetingId}`);
  return response.data;
};

// Reschedule meeting
export const rescheduleMeeting = async (meetingId: string, newDate: string, newTime: string, reason?: string) => {
  const response = await apiClient.put(`/admin/meetings/${meetingId}/reschedule`, {
    newDate,
    newTime,
    reason,
  });
  return response.data;
};

// Delete meeting
export const deleteMeeting = async (meetingId: string) => {
  const response = await apiClient.delete(`/admin/meetings/${meetingId}`);
  return response.data;
};

export const meetingService = {
  createMeeting,
  getAllMeetings,
  getTodaysMeetings,
  getUpcomingMeetings,
  getMeetingById,
  updateMeeting,
  completeMeeting,
  cancelMeeting,
  rescheduleMeeting,
  deleteMeeting,
};

export default meetingService;
