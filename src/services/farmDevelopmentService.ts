import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Customer Farm Development Service
export const farmDevelopmentService = {
    // Create new farm development request
    createRequest: async (requestData: any) => {
        const token = localStorage.getItem('token');
        const response = await axios.post(
            `${API_URL}/farm-development`,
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

    // Get my farm development projects
    getMyProjects: async () => {
        const token = localStorage.getItem('token');
        const response = await axios.get(
            `${API_URL}/farm-development/my-projects`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );
        return response.data;
    },

    // Get specific project by ID
    getProjectById: async (id: string) => {
        const token = localStorage.getItem('token');
        const response = await axios.get(
            `${API_URL}/farm-development/${id}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );
        return response.data;
    },

    // Update project
    updateProject: async (id: string, updateData: any) => {
        const token = localStorage.getItem('token');
        const response = await axios.put(
            `${API_URL}/farm-development/${id}`,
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

// Admin Farm Development Service
export const farmDevelopmentAdminService = {
    // Get all farm development projects
    getAllProjects: async (params?: { status?: string; page?: number; limit?: number }) => {
        const token = localStorage.getItem('token');
        const queryParams = new URLSearchParams();
        if (params?.status) queryParams.append('status', params.status);
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());

        const response = await axios.get(
            `${API_URL}/farm-development/admin/all?${queryParams.toString()}`,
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
            `${API_URL}/farm-development/admin/stats`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );
        return response.data;
    },

    // Update approval status
    updateApproval: async (id: string, approvalData: { approvalStatus: string; rejectionReason?: string }) => {
        const token = localStorage.getItem('token');
        const response = await axios.put(
            `${API_URL}/farm-development/admin/${id}/approval`,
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

    // Add site visit
    addSiteVisit: async (id: string, visitData: any) => {
        const token = localStorage.getItem('token');
        const response = await axios.post(
            `${API_URL}/farm-development/admin/${id}/site-visit`,
            visitData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        return response.data;
    },

    // Update project timeline
    updateTimeline: async (id: string, timelineData: any) => {
        const token = localStorage.getItem('token');
        const response = await axios.put(
            `${API_URL}/farm-development/admin/${id}/timeline`,
            timelineData,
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
