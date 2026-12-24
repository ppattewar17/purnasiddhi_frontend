const API_URL = 'http://localhost:5000/api';

export interface CategoryStats {
    total: number;
    pending: number;
    approved: number;
    publicListings: number;
}

export interface DashboardStats {
    pending: number;
    approved: number;
    rejected: number;
    publicListings: number;
    byCategory?: { PLOT: CategoryStats; FLAT: CategoryStats };
}

export interface PlotRequest {
    _id: string;
    caseId: string;
    customerId: {
        _id: string;
        fullName: string;
        email: string;
        phoneNumber: string;
    };
    service: string;
    subService: string;
    requestData: any;
    status: string;
    approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
    visibility?: 'LOW' | 'MEDIUM' | 'HIGH';
    isPublicListing: boolean;
    publicArea?: string;
    publicCity?: string;
    approvedBy?: any;
    approvedAt?: string;
    rejectedBy?: any;
    rejectedAt?: string;
    rejectionReason?: string;
    metadata?: any;
    createdAt: string;
    updatedAt: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
    errors?: Array<{ field: string; message: string }>;
}

export const adminService = {
    // Get dashboard statistics
    async getDashboardStats(token: string): Promise<ApiResponse<DashboardStats>> {
        const response = await fetch(`${API_URL}/admin/dashboard/stats`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Get all plots with filters
    async getAllPlots(token: string, filters?: {
        service?: string;
        status?: string;
        approvalStatus?: string;
        page?: number;
        limit?: number;
    }): Promise<ApiResponse<{ cases: PlotRequest[]; total: number; page: number; pages: number }>> {
        const queryParams = new URLSearchParams();
        if (filters?.service) queryParams.append('service', filters.service);
        if (filters?.status) queryParams.append('status', filters.status);
        if (filters?.approvalStatus) queryParams.append('approvalStatus', filters.approvalStatus);
        if (filters?.page) queryParams.append('page', filters.page.toString());
        if (filters?.limit) queryParams.append('limit', filters.limit.toString());

        const url = `${API_URL}/admin/plots${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Get single plot details
    async getPlotById(plotId: string, token: string): Promise<ApiResponse<{ case: PlotRequest }>> {
        const response = await fetch(`${API_URL}/admin/plots/${plotId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Approve plot request
    async approvePlot(plotId: string, visibility: string, token: string): Promise<ApiResponse<{ case: PlotRequest }>> {
        const response = await fetch(`${API_URL}/admin/plots/${plotId}/approve`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ visibility })
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Reject plot request
    async rejectPlot(plotId: string, reason: string, token: string): Promise<ApiResponse<{ case: PlotRequest }>> {
        const response = await fetch(`${API_URL}/admin/plots/${plotId}/reject`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reason })
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Update visibility
    async updateVisibility(plotId: string, visibility: string, token: string): Promise<ApiResponse<{ case: PlotRequest }>> {
        const response = await fetch(`${API_URL}/admin/plots/${plotId}/visibility`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ visibility })
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Get recent plots
    async getRecentPlots(token: string, limit: number = 5): Promise<ApiResponse<{ cases: PlotRequest[] }>> {
        const response = await fetch(`${API_URL}/admin/plots/recent?limit=${limit}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Update plot request (all fields editable)
    async updatePlotRequest(
        plotId: string,
        updateData: {
            requestData?: any;
            visibility?: string;
            approvalStatus?: string;
            metadata?: any;
            publicArea?: string;
            publicCity?: string;
        },
        token: string
    ): Promise<ApiResponse<{ case: PlotRequest }>> {
        const response = await fetch(`${API_URL}/admin/plots/${plotId}/update`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    }
};
