import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Agent Partner Service for Customer Side
export const agentPartnerService = {
  // Register as agent/partner
  registerAgent: async (agentData: any) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/agent-partner/register`,
      agentData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Get my agent profile
  getMyProfile: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/agent-partner/profile`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Update agent profile
  updateProfile: async (updateData: any) => {
    const token = localStorage.getItem('token');
    const response = await axios.put(
      `${API_URL}/agent-partner/profile`,
      updateData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Submit a new lead
  submitLead: async (leadData: any) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/agent-partner/leads`,
      leadData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Get my submitted leads
  getMyLeads: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/agent-partner/leads`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Get commission summary
  getCommissionSummary: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/agent-partner/commission`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Upload document
  uploadDocument: async (documentData: any) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/agent-partner/documents`,
      documentData,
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

// Admin Agent Partner Service for Admin Side
export const agentPartnerAdminService = {
  // Get all agents
  getAllAgents: async (params?: { status?: string; agentType?: string; page?: number; limit?: number }) => {
    const token = localStorage.getItem('token');
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.agentType) queryParams.append('agentType', params.agentType);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await axios.get(
      `${API_URL}/admin/agent-partner?${queryParams.toString()}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Get agent statistics
  getAgentStats: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/admin/agent-partner/stats`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Get agent by ID
  getAgentById: async (id: string) => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/admin/agent-partner/${id}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Update agent status (Approve/Reject/Suspend)
  updateAgentStatus: async (id: string, statusData: { status: string; rejectionReason?: string; adminNotes?: string }) => {
    const token = localStorage.getItem('token');
    const response = await axios.patch(
      `${API_URL}/admin/agent-partner/${id}/status`,
      statusData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Get all leads from all agents
  getAllLeads: async (params?: { leadStatus?: string; propertyType?: string; page?: number; limit?: number }) => {
    const token = localStorage.getItem('token');
    const queryParams = new URLSearchParams();
    if (params?.leadStatus) queryParams.append('leadStatus', params.leadStatus);
    if (params?.propertyType) queryParams.append('propertyType', params.propertyType);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await axios.get(
      `${API_URL}/admin/agent-partner/leads/all?${queryParams.toString()}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  },

  // Update lead status
  updateLeadStatus: async (agentId: string, leadId: string, statusData: { leadStatus: string; notes?: string }) => {
    const token = localStorage.getItem('token');
    const response = await axios.patch(
      `${API_URL}/admin/agent-partner/${agentId}/leads/${leadId}`,
      statusData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Update commission structure
  updateCommissionStructure: async (id: string, commissionData: { type?: string; rate?: number }) => {
    const token = localStorage.getItem('token');
    const response = await axios.patch(
      `${API_URL}/admin/agent-partner/${id}/commission`,
      commissionData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Add commission to agent
  addCommission: async (id: string, commissionData: { amount: number; notes?: string }) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/admin/agent-partner/${id}/commission/add`,
      commissionData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Mark commission as paid
  payCommission: async (id: string, paymentData: { amount: number; notes?: string }) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/admin/agent-partner/${id}/commission/pay`,
      paymentData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Add admin comment
  addComment: async (id: string, commentData: { comment: string }) => {
    const token = localStorage.getItem('token');
    const response = await axios.post(
      `${API_URL}/admin/agent-partner/${id}/comment`,
      commentData,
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
