import axios from 'axios';

const API_URL = 'http://localhost:5000/api/admin/plot-interests';

// Get auth token from localStorage
const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const adminPlotInterestService = {
    // Get all plot interests with filters
    getAllPlotInterests: async (filters?: {
        status?: string;
        priority?: string;
        assignedTo?: string;
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: string;
        sortOrder?: string;
        dateFrom?: string;
        dateTo?: string;
        sortingStatus?: string;
        isQualified?: boolean;
        minScore?: number;
        maxScore?: number;
        contactStatus?: string;
    }) => {
        const response = await axios.get(API_URL, {
            params: filters,
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Get plot interest statistics
    getStats: async () => {
        const response = await axios.get(`${API_URL}/stats`, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Get plot-wise grouping (Phase 2: Updated with new stats)
    getPlotWiseInterests: async (category?: 'PLOT' | 'FLAT') => {
        const response = await axios.get(`${API_URL}/plot-wise`, {
            headers: getAuthHeader(),
            params: category ? { category } : undefined
        });
        return response.data;
    },

    // Phase 2: Get leads by plot with filters
    getLeadsByPlot: async (
        plotId: string,
        filters?: {
            contactStatus?: string;
            sortingStatus?: string;
            /** 'true': only the buyer / tenant of a sold property */
            sold?: string;
            search?: string;
            sortBy?: string;
            sortOrder?: string;
            page?: number;
            limit?: number;
        }
    ) => {
        const response = await axios.get(`${API_URL}/by-plot/${plotId}`, {
            params: filters,
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Get single plot interest by ID
    getPlotInterestById: async (id: string) => {
        const response = await axios.get(`${API_URL}/${id}`, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Update plot interest status
    updatePlotInterestStatus: async (
        id: string,
        data: {
            status?: string;
            priority?: string;
            assignedTo?: string;
            nextFollowUpDate?: string;
        }
    ) => {
        const response = await axios.put(`${API_URL}/${id}/status`, data, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Phase 1: Update sorting status
    updateSortingStatus: async (id: string, sortingStatus: string) => {
        const response = await axios.put(`${API_URL}/${id}/sorting-status`, { sortingStatus }, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Phase 1: Bulk update sorting status
    bulkUpdateSortingStatus: async (interestIds: string[], sortingStatus: string) => {
        const response = await axios.put(
            `${API_URL}/bulk/sorting-status`,
            { interestIds, sortingStatus },
            { headers: getAuthHeader() }
        );
        return response.data;
    },

    // Follow-up: log what was discussed on the call and optionally schedule a meeting
    addFollowUp: async (
        id: string,
        data: {
            callResult: string;
            discussion?: string;
            meeting?: {
                date: string; // YYYY-MM-DD
                startTime: string; // HH:mm
                duration?: number;
                meetingType?: string;
                location?: string;
            };
        }
    ) => {
        const response = await axios.post(`${API_URL}/${id}/follow-ups`, data, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Follow-up history (calls + meetings) for an enquiry
    getFollowUps: async (id: string) => {
        const response = await axios.get(`${API_URL}/${id}/follow-ups`, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Sell / rent the property to this interested customer (takes it off Available Properties)
    markSold: async (id: string) => {
        const response = await axios.put(`${API_URL}/${id}/sold`, {}, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Undo a sale marked by mistake (the property is listed again)
    undoSold: async (plotId: string) => {
        const response = await axios.put(`${API_URL}/by-plot/${plotId}/unsold`, {}, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    // Delete plot interest
    deletePlotInterest: async (id: string) => {
        const response = await axios.delete(`${API_URL}/${id}`, {
            headers: getAuthHeader()
        });
        return response.data;
    }
};
