import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Customer Company Partnership Service
export const companyPartnershipService = {
  // Create company partnership request
  createRequest: async (requestData: any) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/company-partnership`,
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Get my requests
  getMyRequests: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/company-partnership/my-requests`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Get specific partnership by ID
  getPartnershipById: async (id: string) => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/company-partnership/${id}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Update partnership
  updatePartnership: async (id: string, updateData: any) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(
      `${API_URL}/company-partnership/${id}`,
      updateData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  }
};

// Admin Company Partnership Service
export const companyPartnershipAdminService = {
  // Get all partnership requests
  getAllPartnerships: async (params?: { status?: string; partnershipType?: string; page?: number; limit?: number }) => {
    const token = localStorage.getItem('token');
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.partnershipType) queryParams.append('partnershipType', params.partnershipType);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await axios.get(
      `${API_URL}/admin/company-partnership/all?${queryParams.toString()}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Get statistics
  getStats: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/admin/company-partnership/stats`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Update approval status
  updateApproval: async (id: string, approvalData: { approvalStatus: string; rejectionReason?: string; approvalConditions?: string[] }) => {
    const token = localStorage.getItem('token');
    const response = await axios.patch(
      `${API_URL}/admin/company-partnership/${id}/approval`,
      approvalData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Assign partnership
  assignPartnership: async (id: string, assignData: { assignedTo: string }) => {
    const token = localStorage.getItem('token');
    const response = await axios.patch(
      `${API_URL}/admin/company-partnership/${id}/assign`,
      assignData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Add communication log
  addCommunication: async (id: string, communicationData: any) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/admin/company-partnership/${id}/communication`,
      communicationData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Update status
  updateStatus: async (id: string, statusData: { status: string; adminNotes?: string }) => {
    const token = localStorage.getItem('token');
    const response = await axios.patch(
      `${API_URL}/admin/company-partnership/${id}/status`,
      statusData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  }
};
