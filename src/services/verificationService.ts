const API_URL = 'http://localhost:5000/api';

export interface VerificationCaseData {
    propertyDetails: {
        propertyTitle?: string;
        propertySource: string;
        bksiPropertyId?: string;
        propertyType: string;
        location: {
            state?: string;
            district?: string;
            taluka?: string;
            village?: string;
            locality?: string;
            fullAddress?: string;
            pinCode?: string;
        };
        landDetails?: {
            surveyNumber?: string;
            gatNumber?: string;
            hissaNumber?: string;
            ctsNumber?: string;
            area?: string;
            measurementUnit?: string;
        };
        ownerInfo?: {
            currentOwnerName?: string;
            sellerContact?: string;
        };
        coordinates?: {
            latitude?: number;
            longitude?: number;
        };
        description?: string;
    };
    scope?: any[];
    searchPeriod?: string;
    pricing?: {
        totalAmount: number;
        currency?: string;
    };
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
    errors?: Array<{ field: string; message: string }>;
    count?: number;
    total?: number;
    page?: number;
    pages?: number;
}

export const verificationService = {
    // Create verification case
    async createCase(data: VerificationCaseData, token: string): Promise<ApiResponse<any>> {
        const response = await fetch(`${API_URL}/verification/cases`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    },

    // Get my verification cases
    async getMyCases(token: string, filters?: any): Promise<ApiResponse<any>> {
        const queryParams = new URLSearchParams(filters).toString();
        const url = `${API_URL}/verification/cases${queryParams ? `?${queryParams}` : ''}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    },

    // Get case by ID
    async getCaseById(caseId: string, token: string): Promise<ApiResponse<any>> {
        const response = await fetch(`${API_URL}/verification/cases/${caseId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    },

    // Submit verification case
    async submitCase(caseId: string, token: string): Promise<ApiResponse<any>> {
        const response = await fetch(`${API_URL}/verification/cases/${caseId}/submit`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    },

    // Initiate payment
    async initiatePayment(caseId: string, token: string, paymentData?: any): Promise<ApiResponse<any>> {
        const response = await fetch(`${API_URL}/verification/cases/${caseId}/payment`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paymentData || {})
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    },

    // Upload document
    async uploadDocument(caseId: string, documentData: any, token: string): Promise<ApiResponse<any>> {
        const response = await fetch(`${API_URL}/verification/cases/${caseId}/documents`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(documentData)
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    },

    // Get documents
    async getDocuments(caseId: string, token: string): Promise<ApiResponse<any>> {
        const response = await fetch(`${API_URL}/verification/cases/${caseId}/documents`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    },

    // Get report
    async getReport(caseId: string, token: string): Promise<ApiResponse<any>> {
        const response = await fetch(`${API_URL}/verification/cases/${caseId}/report`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (!response.ok) throw result;
        return result;
    }
};
