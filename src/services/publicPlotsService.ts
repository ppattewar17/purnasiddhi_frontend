const API_URL = 'http://localhost:5000/api';
// Server origin, used to turn relative photo URLs into absolute ones
export const API_ORIGIN = API_URL.replace(/\/api$/, '');

export type PropertyCategory = 'PLOT' | 'FLAT';

export interface ListingPhoto {
    filename: string;
    url: string;
}

export interface PublicPlot {
    _id: string;
    caseId: string;
    service: string;
    subService: string;
    category?: PropertyCategory;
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
    // Flat listing fields
    listingType?: 'SALE' | 'RENT';
    bhkType?: string;
    title?: string;
    carpetArea?: string | number;
    builtUpArea?: string | number;
    floor?: string | number;
    totalFloors?: string | number;
    propertyAge?: string;
    furnishingStatus?: string;
    parkingSpaces?: string | number;
    photos?: ListingPhoto[];
    price?: string | number;
    priceLabel?: string;
    securityDeposit?: string | number;
    maintenanceCharges?: string | number;
    availableFrom?: string;
    possessionStatus?: string;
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

export const photoUrl = (photo: ListingPhoto) =>
    photo.url.startsWith('http') ? photo.url : `${API_ORIGIN}${photo.url}`;

const getJson = async <T,>(url: string): Promise<T> => {
    const response = await fetch(url, {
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
};

export const publicPlotsService = {
    // Search plots or flats by area/city
    async searchPlots(filters: {
        area?: string;
        city?: string;
        category?: PropertyCategory;
        page?: number;
        limit?: number;
    }): Promise<ApiResponse<{ plots: PublicPlot[] }>> {
        const queryParams = new URLSearchParams();
        if (filters.area) queryParams.append('area', filters.area);
        if (filters.city) queryParams.append('city', filters.city);
        if (filters.category) queryParams.append('category', filters.category);
        if (filters.page) queryParams.append('page', filters.page.toString());
        if (filters.limit) queryParams.append('limit', filters.limit.toString());

        return getJson(`${API_URL}/public/plots/search?${queryParams.toString()}`);
    },

    // Get plot / flat details
    async getPlotDetails(plotId: string): Promise<ApiResponse<{ plot: PublicPlot }>> {
        return getJson(`${API_URL}/public/plots/${encodeURIComponent(plotId)}`);
    },

    // Get popular areas (optionally for one category)
    async getPopularAreas(category?: PropertyCategory): Promise<ApiResponse<{ areas: PopularArea[] }>> {
        const query = category ? `?category=${category}` : '';
        return getJson(`${API_URL}/public/plots/popular-areas${query}`);
    }
};
