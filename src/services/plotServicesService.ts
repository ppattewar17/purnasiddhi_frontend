const API_URL = 'http://localhost:5000/api';

export interface BuyPlotData {
    fullName: string;
    phoneNumber: string;
    email: string;
    preferredLocation: string;
    preferredArea?: string;
    budgetFrom: string;
    budgetTo: string;
    plotSize: string;
    purpose: string;
    roadRequirement?: string;
    additionalRequirements?: string;
    preferredGatNumber?: string;
    preferredVillage?: string;
    preferredTaluka?: string;
    preferredDistrict?: string;
}

export interface SellPlotData {
    fullName: string;
    phoneNumber: string;
    email: string;
    location: string;
    village: string;
    taluka: string;
    district: string;
    gatNumber?: string;
    plotSize: string;
    expectedPrice: string;
    propertyType: string;
    roadAccess?: string;
    propertyDescription?: string;
    has712: boolean;
    has8A: boolean;
    hasFerfar: boolean;
    hasOther: boolean;
    otherDocuments?: string;
}

export interface LeasePlotData {
    fullName: string;
    phoneNumber: string;
    email: string;
    preferredLocation: string;
    plotSize: string;
    leaseAmount: string;
    leaseDuration: string;
    purpose: string;
    startDate?: string;
    roadRequirement?: string;
    additionalRequirements?: string;
}

export interface SoleSellingData extends SellPlotData {
    sellingTimeline?: string;
    additionalInfo?: string;
}

export interface CaseResponse {
    success: boolean;
    message?: string;
    data?: {
        case: any;
    };
    error?: string;
    errors?: Array<{ field: string; message: string }>;
}

export const plotServicesService = {
    async submitBuyPlot(data: BuyPlotData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/plot-services/buy`, {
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

    async submitSellPlot(data: SellPlotData | FormData, token: string): Promise<CaseResponse> {
        const headers: HeadersInit = {
            'Authorization': `Bearer ${token}`
        };

        let body: any;

        // Check if data is FormData (for file uploads) or regular object
        if (data instanceof FormData) {
            body = data;
            // Don't set Content-Type for FormData - browser will set it with boundary
        } else {
            headers['Content-Type'] = 'application/json';
            body = JSON.stringify(data);
        }

        const response = await fetch(`${API_URL}/plot-services/sell`, {
            method: 'POST',
            headers,
            body
        });

        const result = await response.json();

        if (!response.ok) {
            throw result;
        }

        return result;
    },

    async submitLeasePlot(data: LeasePlotData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/plot-services/lease`, {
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

    async submitSoleSelling(data: SoleSellingData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/plot-services/sole-selling`, {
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

    async getMyCases(token: string, filters?: any): Promise<any> {
        const queryParams = new URLSearchParams(filters).toString();
        const url = `${API_URL}/plot-services/my-cases${queryParams ? `?${queryParams}` : ''}`;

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

    async getCaseById(caseId: string, token: string): Promise<any> {
        const response = await fetch(`${API_URL}/plot-services/cases/${caseId}`, {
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

    async getDocument(caseId: string, filename: string, token: string): Promise<Blob> {
        const response = await fetch(`${API_URL}/plot-services/documents/${caseId}/${filename}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to download document');
        }

        return await response.blob();
    }
};
