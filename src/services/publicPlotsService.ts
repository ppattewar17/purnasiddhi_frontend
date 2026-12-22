const API_URL = 'http://localhost:5000/api';

export interface PublicPlot {
    _id: string;
    caseId: string;
    service: string;
    subService: string;
    visibility: string;
    publicArea: string;
    publicCity: string;
    createdAt: string;
    description?: string;
    limitedInfo?: boolean;
    // Medium visibility fields
    metadata?: any;
    propertyType?: string;
    plotSize?: string;
    // High visibility fields
    expectedPrice?: string;
    budget?: string;
    purpose?: string;
    roadAccess?: string;
    hasDocuments?: boolean;
}

export interface PopularArea {
    area: string;
    city: string;
    count: number;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    count?: number;
    total?: number;
    page?: number;
    pages?: number;
}

export const publicPlotsService = {
    // Search plots by area/city
    async searchPlots(filters: {
        area?: string;
        city?: string;
        page?: number;
        limit?: number;
    }): Promise<ApiResponse<{ plots: PublicPlot[] }>> {
        const queryParams = new URLSearchParams();
        if (filters.area) queryParams.append('area', filters.area);
        if (filters.city) queryParams.append('city', filters.city);
        if (filters.page) queryParams.append('page', filters.page.toString());
        if (filters.limit) queryParams.append('limit', filters.limit.toString());

        const response = await fetch(`${API_URL}/public/plots/search?${queryParams.toString()}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Get plot details
    async getPlotDetails(plotId: string): Promise<ApiResponse<{ plot: PublicPlot }>> {
        const response = await fetch(`${API_URL}/public/plots/${plotId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    // Get popular areas
    async getPopularAreas(): Promise<ApiResponse<{ areas: PopularArea[] }>> {
        const response = await fetch(`${API_URL}/public/plots/popular-areas`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    }
};
