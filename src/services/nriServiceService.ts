const API_URL = 'http://localhost:5000/api';

export interface NRIServiceData {
    // NRI Details
    nriDetails: {
        fullName: string;
        currentCountry: string;
        currentCity?: string;
        contactNumber: string;
        whatsappNumber?: string;
        email: string;
        alternateContact?: string;
        indianAddress?: {
            street?: string;
            city?: string;
            state?: string;
            pincode?: string;
        };
    };

    // Service Type
    serviceType: ('PROPERTY_INSPECTION' | 'PURCHASE_ASSISTANCE' | 'SALE_ASSISTANCE' |
        'PROPERTY_MAINTENANCE' | 'TENANT_MANAGEMENT' | 'CONSTRUCTION_MONITORING' |
        'DOCUMENT_COLLECTION' | 'PERIODIC_REPORTS')[];

    // Property Details (if applicable)
    propertyDetails?: {
        hasProperty: boolean;
        propertyType?: 'RESIDENTIAL' | 'COMMERCIAL' | 'AGRICULTURAL' | 'PLOT';
        propertyLocation?: string;
        propertyAddress?: string;
        currentStatus?: 'VACANT' | 'RENTED' | 'UNDER_CONSTRUCTION' | 'OCCUPIED_BY_FAMILY';
    };

    // Property Inspection Request
    inspectionRequest?: {
        inspectionType: 'INITIAL_INSPECTION' | 'PERIODIC_INSPECTION' | 'TENANT_VERIFICATION' | 'CONSTRUCTION_PROGRESS';
        urgency: 'NORMAL' | 'URGENT' | 'IMMEDIATE';
        preferredDate?: Date;
        specificRequirements?: string;
    };

    // Tenant Management
    tenantManagement?: {
        currentlyRented: boolean;
        tenantDetails?: {
            tenantName?: string;
            tenantContact?: string;
            monthlyRent?: number;
            leaseStartDate?: Date;
            leaseEndDate?: Date;
        };
        managementNeeded?: ('RENT_COLLECTION' | 'MAINTENANCE_COORDINATION' |
            'TENANT_COMMUNICATION' | 'LEASE_RENEWAL' | 'TENANT_VERIFICATION')[];
    };

    // Construction Monitoring
    constructionMonitoring?: {
        projectType?: string;
        projectStatus?: 'PLANNING' | 'IN_PROGRESS' | 'NEAR_COMPLETION';
        contractorDetails?: {
            contractorName?: string;
            contractorContact?: string;
        };
        monitoringFrequency?: 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY';
        specificConcerns?: string;
    };

    // Document Services
    documentServices?: {
        requiredDocuments?: ('PROPERTY_PAPERS' | '7_12_EXTRACT' | '8A' | 'FERFAR' |
            'TAX_RECEIPTS' | 'ELECTRICITY_BILLS' | 'WATER_BILLS' |
            'PROPERTY_TAX' | 'OTHER')[];
        documentPurpose?: string;
        urgency?: 'NORMAL' | 'URGENT';
    };

    // Reporting Preferences
    reportingPreferences?: {
        reportFrequency: 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'AS_NEEDED';
        preferredFormat: 'EMAIL' | 'WHATSAPP' | 'VIDEO_CALL' | 'DETAILED_REPORT';
        includePhotos: boolean;
        includeVideos: boolean;
    };

    // Additional Requirements
    additionalRequirements?: string;
}

export interface CaseResponse {
    success: boolean;
    message?: string;
    data?: {
        nriService?: any;
        nriServices?: any[];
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

export const nriServiceService = {
    async createNRIService(data: NRIServiceData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/nri-service`, {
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

    async getMyNRIServices(token: string, filters?: any): Promise<CaseResponse> {
        const queryParams = filters ? new URLSearchParams(filters).toString() : '';
        const url = `${API_URL}/nri-service/my-services${queryParams ? `?${queryParams}` : ''}`;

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

    async getNRIServiceById(id: string, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/nri-service/${id}`, {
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

    async updateNRIService(id: string, data: Partial<NRIServiceData>, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/nri-service/${id}`, {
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
