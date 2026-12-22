const API_URL = 'http://localhost:5000/api';

export interface PartnershipData {
    // Property Owner Details
    ownerDetails: {
        fullName: string;
        contactNumber: string;
        email?: string;
        alternateNumber?: string;
        address?: {
            street?: string;
            city?: string;
            state?: string;
            pincode?: string;
        };
        aadhaarNumber?: string;
        panNumber?: string;
    };

    // Property Details
    propertyDetails: {
        propertyType: 'RESIDENTIAL_PLOT' | 'AGRICULTURAL_LAND' | 'COMMERCIAL_PLOT' | 'FARMHOUSE' | 'NA_PLOT' | 'OTHER';
        location: string;
        village?: string;
        taluka?: string;
        district?: string;
        gatNumber?: string;
        plotSize: string;
        plotDimensions?: string;
        roadAccess?: string;
        propertyDescription?: string;
    };

    // Pricing
    pricing: {
        expectedPrice: string;
        pricePerUnit?: string;
        negotiable: boolean;
        minimumPrice?: string;
    };

    // Documents Available
    documents: {
        has712: boolean;
        has8A: boolean;
        hasFerfar: boolean;
        hasTitleSearch: boolean;
        hasZoneCertificate: boolean;
        hasSurveyMap: boolean;
        otherDocuments?: string;
    };

    // Selling Terms
    sellingTerms?: {
        sellingType: 'SOLE_SELLING' | 'SHARED_LISTING' | 'EXCLUSIVE_MANDATE';
        commissionRate?: string;
        mandatePeriod?: string;
        marketingAuthorization: boolean;
        signboardPermission: boolean;
    };

    // Additional Information
    additionalInfo?: string;
}

export interface BuyerInquiryData {
    partnershipId: string;
    buyerName: string;
    buyerContact: string;
    buyerEmail?: string;
    offerPrice?: string;
    inquiryDate: Date;
    remarks?: string;
}

export interface CaseResponse {
    success: boolean;
    message?: string;
    data?: {
        partnership?: any;
        partnerships?: any[];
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

export const partnershipService = {
    async createPartnership(data: PartnershipData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/partnership`, {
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

    async getMyPartnerships(token: string, filters?: any): Promise<CaseResponse> {
        const queryParams = filters ? new URLSearchParams(filters).toString() : '';
        const url = `${API_URL}/partnership/my-partnerships${queryParams ? `?${queryParams}` : ''}`;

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

    async getPartnershipById(id: string, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/partnership/${id}`, {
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

    async updatePartnership(id: string, data: Partial<PartnershipData>, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/partnership/${id}`, {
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
    },

    async addBuyerInquiry(id: string, data: Omit<BuyerInquiryData, 'partnershipId'>, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/partnership/${id}/buyer-inquiry`, {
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
    }
};
