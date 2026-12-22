const API_URL = 'http://localhost:5000/api';

export interface InvestmentData {
    // Investment Type
    investmentType: 'INVESTMENT_INQUIRY' | 'JOINT_VENTURE' | 'PROJECT_PARTNERSHIP' | 'LAND_POOLING';

    // Investor Details
    investorDetails: {
        investorType: 'INDIVIDUAL' | 'COMPANY' | 'PARTNERSHIP_FIRM' | 'HUF' | 'TRUST';
        fullName: string;
        companyName?: string;
        contactNumber: string;
        email?: string;
        panNumber?: string;
        gstNumber?: string;
        address?: {
            street?: string;
            city?: string;
            state?: string;
            pincode?: string;
        };
    };

    // Investment Capacity
    investmentCapacity: {
        minimumInvestment: number;
        maximumInvestment?: number;
        preferredInvestmentType?: 'LAND_PURCHASE' | 'DEVELOPMENT' | 'JOINT_VENTURE' | 'FLEXIBLE';
        investmentHorizon?: string;
        expectedReturns?: string;
    };

    // Project Preferences
    projectPreferences?: {
        projectType?: ('RESIDENTIAL' | 'COMMERCIAL' | 'MIXED_USE' | 'AGRICULTURAL' | 'INDUSTRIAL')[];
        preferredLocations?: string[];
        minimumProjectSize?: string;
        maximumProjectSize?: string;
        developmentStage?: 'LAND_ACQUISITION' | 'PLANNING_STAGE' | 'UNDER_CONSTRUCTION' | 'READY_TO_SELL' | 'ANY';
    };

    // Project Proposal (if proposing)
    projectProposal?: {
        projectName?: string;
        projectLocation?: string;
        totalProjectCost?: number;
        landCost?: number;
        developmentCost?: number;
        projectedRevenue?: number;
        projectDuration?: string;
        profitSharingRatio?: string;
        description?: string;
        projectDocuments?: string[];
    };

    remarks?: string;
}

export interface CaseResponse {
    success: boolean;
    message?: string;
    data?: {
        investment?: any;
        investments?: any[];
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

export const investmentService = {
    async createInvestment(data: InvestmentData, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/investment`, {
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

    async getMyInvestments(token: string, filters?: any): Promise<CaseResponse> {
        const queryParams = filters ? new URLSearchParams(filters).toString() : '';
        const url = `${API_URL}/investment/my-investments${queryParams ? `?${queryParams}` : ''}`;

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

    async getInvestmentById(id: string, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/investment/${id}`, {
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

    async updateInvestment(id: string, data: Partial<InvestmentData>, token: string): Promise<CaseResponse> {
        const response = await fetch(`${API_URL}/investment/${id}`, {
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
