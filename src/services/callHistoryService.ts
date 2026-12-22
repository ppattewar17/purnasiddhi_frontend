import axios from 'axios';

const API_URL = 'http://localhost:5000/api/admin/call-history';

// Get auth token from localStorage
const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const callHistoryService = {
    // Record a call
    recordCall: async (data: {
        leadId: string;
        callResult: string;
        note?: string;
        duration?: number;
    }) => {
        const response = await axios.post(API_URL, data, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Get call history for a lead
    getLeadCallHistory: async (leadId: string) => {
        const response = await axios.get(`${API_URL}/lead/${leadId}`, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Get my calls
    getMyCalls: async (page: number = 1, limit: number = 20) => {
        const response = await axios.get(`${API_URL}/my-calls`, {
            params: { page, limit },
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Get call statistics
    getCallStats: async (filters?: {
        startDate?: string;
        endDate?: string;
        userId?: string;
    }) => {
        const response = await axios.get(`${API_URL}/stats`, {
            params: filters,
            headers: getAuthHeader()
        });
        return response.data;
    }
};

export default callHistoryService;
