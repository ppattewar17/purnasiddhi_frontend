import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface LegalAssistanceRequest {
    serviceType: string;
    customerDetails: {
        fullName: string;
        contactNumber: string;
        email: string;
        address: string;
        alternateContact?: string;
    };
    propertyDetails: {
        propertyType: string;
        location: string;
        area?: string;
        areaUnit?: string;
        surveyNumber?: string;
        gatNumber?: string;
        cityTownVillage: string;
        district: string;
        state: string;
        pincode?: string;
    };
    legalServiceDetails: {
        description: string;
        urgency?: string;
        preferredDate?: Date | string;
        existingDocuments?: string[];
        specificRequirements?: string;
        estimatedBudget?: number;
        additionalNotes?: string;
    };
    documents?: any[];
}

export const legalAssistanceService = {
    // Create new legal assistance request
    createRequest: async (token: string, data: LegalAssistanceRequest) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.post(`${API_URL}/legal-assistance`, data, config);
    },

    // Get all my requests
    getMyRequests: async (token: string, status?: string, serviceType?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        let url = `${API_URL}/legal-assistance/my-requests`;
        const params = [];
        if (status) params.push(`status=${status}`);
        if (serviceType) params.push(`serviceType=${serviceType}`);
        if (params.length > 0) url += `?${params.join('&')}`;
        
        return await axios.get(url, config);
    },

    // Get single request by ID
    getRequestById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/legal-assistance/${id}`, config);
    },

    // Update request
    updateRequest: async (token: string, id: string, data: Partial<LegalAssistanceRequest>) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.put(`${API_URL}/legal-assistance/${id}`, data, config);
    },

    // Cancel request
    cancelRequest: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.post(`${API_URL}/legal-assistance/${id}/cancel`, {}, config);
    },

    // Get stats
    getMyStats: async (token: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/legal-assistance/my-stats`, config);
    }
};

// Admin Services
interface ApprovalPayload {
    approvalStatus: 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
    visibility?: 'LOW' | 'MEDIUM' | 'HIGH' | 'PUBLIC' | 'PRIVATE';
}

interface StatusUpdatePayload {
    status: string;
    remarks?: string;
    estimatedCompletionDate?: Date | string;
}

export const legalAssistanceAdminService = {
    // Get all requests
    getAllRequests: async (token: string, filters?: {
        status?: string;
        serviceType?: string;
        approvalStatus?: string;
        page?: number;
        limit?: number;
    }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        let url = `${API_URL}/admin/legal-assistance`;
        const params = [];
        if (filters?.status) params.push(`status=${filters.status}`);
        if (filters?.serviceType) params.push(`serviceType=${filters.serviceType}`);
        if (filters?.approvalStatus) params.push(`approvalStatus=${filters.approvalStatus}`);
        if (filters?.page) params.push(`page=${filters.page}`);
        if (filters?.limit) params.push(`limit=${filters.limit}`);
        if (params.length > 0) url += `?${params.join('&')}`;
        
        return await axios.get(url, config);
    },

    // Get single request
    getRequestById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/admin/legal-assistance/${id}`, config);
    },

    // Update approval status
    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/legal-assistance/${id}/approval`, payload, config);
    },

    // Update status
    updateStatus: async (token: string, id: string, payload: StatusUpdatePayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/legal-assistance/${id}/status`, payload, config);
    },

    // Assign request
    assignRequest: async (token: string, id: string, assignedTo: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/legal-assistance/${id}/assign`, { assignedTo }, config);
    },

    // Add internal note
    addNote: async (token: string, id: string, note: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.post(`${API_URL}/admin/legal-assistance/${id}/notes`, { note }, config);
    },

    // Update admin notes
    updateAdminNotes: async (token: string, id: string, adminNotes: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/legal-assistance/${id}/admin-notes`, { adminNotes }, config);
    },

    // Get stats
    getStats: async (token: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/admin/legal-assistance/stats`, config);
    },

    // Delete request
    deleteRequest: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.delete(`${API_URL}/admin/legal-assistance/${id}`, config);
    }
};
