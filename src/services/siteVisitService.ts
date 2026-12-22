const API_URL = 'http://localhost:5000/api';

export interface SiteVisitData {
    // Customer Details
    customerDetails: {
        fullName: string;
        contactNumber: string;
        email?: string;
        alternateNumber?: string;
    };

    // Visit Type
    visitType: 'PROPERTY_INSPECTION' | 'MEASUREMENT' | 'FIELD_VERIFICATION' | 'PROGRESS_CHECK' | 'CONSULTATION';

    // Property/Site Details
    siteDetails: {
        location: string;
        village?: string;
        taluka?: string;
        district?: string;
        gatNumber?: string;
        approximateArea?: string;
        accessInstructions?: string;
        landmarks?: string;
    };

    // Purpose of Visit
    visitPurpose: {
        primaryPurpose: string;
        specificRequirements: string[];
        measurementRequired: boolean;
        photographyRequired: boolean;
        videoRequired: boolean;
        surveyReportRequired: boolean;
    };

    // Measurement Requirements
    measurementDetails?: {
        measurementType: 'BOUNDARY' | 'INTERNAL' | 'CONSTRUCTION' | 'FULL_SURVEY';
        specificAreas?: string[];
        accuracyRequired?: 'STANDARD' | 'HIGH_PRECISION';
        surveyEquipment?: 'TAPE' | 'LASER' | 'GPS' | 'TOTAL_STATION';
    };

    // Scheduling
    scheduling: {
        preferredDate: Date;
        alternateDate?: Date;
        preferredTime: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'ANYTIME';
        urgency: 'NORMAL' | 'URGENT' | 'IMMEDIATE';
        estimatedDuration?: string;
    };

    // Team Requirements
    teamRequirements?: {
        engineerRequired: boolean;
        surveyorRequired: boolean;
        architectRequired: boolean;
        legalExpertRequired: boolean;
        numberOfPeople?: number;
    };

    // Documents to Verify
    documentsToVerify?: {
        documents: ('7_12' | '8A' | 'FERFAR' | 'PROPERTY_CARD' | 'SURVEY_MAP' |
            'TITLE_DEED' | 'POSSESSION_LETTER' | 'OTHER')[];
        verificationLevel?: 'BASIC' | 'DETAILED' | 'LEGAL_VERIFICATION';
    };

    // Additional Requirements
    additionalRequirements?: string;
}

export interface CaseResponse {
    success: boolean;
    message?: string;
    data?: {
        siteVisit?: any;
        siteVisits?: any[];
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

export const siteVisitService = {
    async createSiteVisit(data: SiteVisitData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/site-visit`, {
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

    async getMySiteVisits(token: string, filters?: any): Promise<CaseResponse> {
        const queryParams = filters ? new URLSearchParams(filters).toString() : '';
        const url = `${API_URL}/site-visit/my-visits${queryParams ? `?${queryParams}` : ''}`;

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

    async getSiteVisitById(id: string, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/site-visit/${id}`, {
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

    async updateSiteVisit(id: string, data: Partial<SiteVisitData>, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/site-visit/${id}`, {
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
