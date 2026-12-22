const API_URL = 'http://localhost:5000/api';

export interface VastuAdvisoryData {
    // Customer Details
    customerDetails: {
        fullName: string;
        contactNumber: string;
        email?: string;
        alternateNumber?: string;
    };

    // Service Type
    serviceType: ('VASTU_CONSULTATION' | 'MARKET_ANALYSIS' | 'PROPERTY_ANALYSIS' |
        'INVESTMENT_ADVISORY' | 'CONSTRUCTION_GUIDANCE' | 'LOCATION_RECOMMENDATION')[];

    // Vastu Consultation
    vastuConsultation?: {
        required: boolean;
        consultationType?: 'RESIDENTIAL' | 'COMMERCIAL' | 'INDUSTRIAL' | 'AGRICULTURAL';
        propertyStatus?: 'EXISTING' | 'UNDER_CONSTRUCTION' | 'PLANNING_STAGE';
        specificConcerns?: string[];
        previousConsultation?: boolean;
    };

    // Property Details (if applicable)
    propertyDetails?: {
        hasProperty: boolean;
        propertyType?: 'PLOT' | 'HOUSE' | 'FLAT' | 'COMMERCIAL' | 'FARM';
        location?: string;
        plotSize?: string;
        facing?: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST' | 'NORTH_EAST' | 'NORTH_WEST' | 'SOUTH_EAST' | 'SOUTH_WEST';
        constructedArea?: string;
        numberOfFloors?: number;
    };

    // Market Analysis Request
    marketAnalysis?: {
        required: boolean;
        analysisType?: 'CURRENT_MARKET_RATE' | 'TREND_ANALYSIS' | 'FUTURE_PROJECTION' | 'COMPARATIVE_ANALYSIS';
        targetLocations?: string[];
        propertyType?: 'RESIDENTIAL' | 'COMMERCIAL' | 'AGRICULTURAL' | 'INDUSTRIAL';
        purpose?: 'BUYING' | 'SELLING' | 'INVESTMENT' | 'DEVELOPMENT';
    };

    // Investment Advisory
    investmentAdvisory?: {
        required: boolean;
        investmentBudget?: number;
        investmentHorizon?: string;
        riskAppetite?: 'LOW' | 'MEDIUM' | 'HIGH';
        preferredPropertyType?: ('RESIDENTIAL' | 'COMMERCIAL' | 'AGRICULTURAL' | 'INDUSTRIAL' | 'MIXED_USE')[];
        preferredLocations?: string[];
        expectedReturns?: string;
    };

    // Construction Guidance
    constructionGuidance?: {
        required: boolean;
        constructionType?: 'NEW_CONSTRUCTION' | 'RENOVATION' | 'EXTENSION';
        projectSize?: string;
        budget?: number;
        timeline?: string;
        specificRequirements?: string;
    };

    // Location Recommendation
    locationRecommendation?: {
        required: boolean;
        purpose: 'RESIDENCE' | 'BUSINESS' | 'INVESTMENT' | 'AGRICULTURE';
        budget?: number;
        preferredDistricts?: string[];
        essentialAmenities?: ('SCHOOLS' | 'HOSPITALS' | 'TRANSPORT' | 'MARKETS' | 'ROADS')[];
        distanceFromCity?: string;
    };

    // Additional Requirements
    additionalRequirements?: string;
}

export interface CaseResponse {
    success: boolean;
    message?: string;
    data?: {
        vastuAdvisory?: any;
        vastuAdvisories?: any[];
        count?: number;
        pagination?: {
            total: number;
            page: number;
            pages: number;
        };
    };
    error?: string;
    errors?: Array<{ field: string; message: string }>;
}

export const vastuAdvisoryService = {
    async createVastuAdvisory(data: VastuAdvisoryData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/vastu-advisory`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    async getMyVastuAdvisories(token: string, filters?: any): Promise<CaseResponse> {
        const queryParams = filters ? new URLSearchParams(filters).toString() : '';
        const url = `${API_URL}/vastu-advisory/my-advisories${queryParams ? `?${queryParams}` : ''}`;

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

    async getVastuAdvisoryById(id: string, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/vastu-advisory/${id}`, {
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

    async updateVastuAdvisory(id: string, data: Partial<VastuAdvisoryData>, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/vastu-advisory/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    }
};
