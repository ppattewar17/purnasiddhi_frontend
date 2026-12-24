import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

interface ApprovalPayload {
    approvalStatus: 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
    visibility?: 'LOW' | 'MEDIUM' | 'HIGH';
}

// Partnership Admin Services
export const partnershipAdminService = {
    getAllPartnerships: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/partnership/admin/all?status=${status}`
            : `${API_URL}/partnership/admin/all`;
        return await axios.get(url, config);
    },

    getPartnershipById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/partnership/${id}`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.put(`${API_URL}/partnership/admin/${id}/approval`, payload, config);
    }
};

// Investment Admin Services
export const investmentAdminService = {
    getAllInvestments: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/investment/admin/all?status=${status}`
            : `${API_URL}/investment/admin/all`;
        return await axios.get(url, config);
    },

    getInvestmentById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/investment/${id}`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.put(`${API_URL}/investment/admin/${id}/approval`, payload, config);
    }
};

// NRI Service Admin Services
export const nriServiceAdminService = {
    getAllNRIServices: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/nri-service/admin/all?status=${status}`
            : `${API_URL}/nri-service/admin/all`;
        return await axios.get(url, config);
    },

    getNRIServiceById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/nri-service/${id}`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.put(`${API_URL}/nri-service/admin/${id}/approval`, payload, config);
    }
};

// Site Visit Admin Services
export const siteVisitAdminService = {
    getAllSiteVisits: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/site-visit/admin/all?status=${status}`
            : `${API_URL}/site-visit/admin/all`;
        return await axios.get(url, config);
    },

    getSiteVisitById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/site-visit/${id}`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.put(`${API_URL}/site-visit/admin/${id}/approval`, payload, config);
    }
};

// Vastu Advisory Admin Services
export const vastuAdvisoryAdminService = {
    getAllVastuAdvisories: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/vastu-advisory/admin/all?status=${status}`
            : `${API_URL}/vastu-advisory/admin/all`;
        return await axios.get(url, config);
    },

    getVastuAdvisoryById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/vastu-advisory/${id}`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.put(`${API_URL}/vastu-advisory/admin/${id}/approval`, payload, config);
    }
};

// Legal Assistance Admin Services
export const legalAssistanceAdminService = {
    getAllLegalAssistance: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/admin/legal-assistance?status=${status}`
            : `${API_URL}/admin/legal-assistance`;
        return await axios.get(url, config);
    },

    getLegalAssistanceById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/admin/legal-assistance/${id}`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/legal-assistance/${id}/approval`, payload, config);
    },

    updateStatus: async (token: string, id: string, payload: { status: string; remarks?: string; estimatedCompletionDate?: string }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/legal-assistance/${id}/status`, payload, config);
    }
};
// Agent Partner Admin Services
export const agentPartnerAdminService = {
    getAllAgents: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/admin/agent-partner?status=${status}`
            : `${API_URL}/admin/agent-partner`;
        return await axios.get(url, config);
    },

    getAgentById: async (token: string, id: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/admin/agent-partner/${id}`, config);
    },

    getAgentStats: async (token: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/admin/agent-partner/stats`, config);
    },

    updateAgentStatus: async (token: string, id: string, payload: { status: string; rejectionReason?: string; adminNotes?: string }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/agent-partner/${id}/status`, payload, config);
    },

    getAllLeads: async (token: string, leadStatus?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = leadStatus
            ? `${API_URL}/admin/agent-partner/leads/all?leadStatus=${leadStatus}`
            : `${API_URL}/admin/agent-partner/leads/all`;
        return await axios.get(url, config);
    },

    updateCommissionStructure: async (token: string, id: string, payload: { type?: string; rate?: number }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/agent-partner/${id}/commission`, payload, config);
    },

    addCommission: async (token: string, id: string, payload: { amount: number; notes?: string }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.post(`${API_URL}/admin/agent-partner/${id}/commission/add`, payload, config);
    },

    payCommission: async (token: string, id: string, payload: { amount: number; notes?: string }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.post(`${API_URL}/admin/agent-partner/${id}/commission/pay`, payload, config);
    }
};


// Farm Development Admin Services
export const farmDevelopmentAdminService = {
    getAllFarmProjects: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/farm-development/admin/all?status=${status}`
            : `${API_URL}/farm-development/admin/all`;
        return await axios.get(url, config);
    },

    getFarmStats: async (token: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/farm-development/admin/stats`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.put(`${API_URL}/farm-development/admin/${id}/approval`, payload, config);
    }
};


// Company Partnership Admin Services
export const companyPartnershipAdminService = {
    getAllPartnerships: async (token: string, status?: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        const url = status
            ? `${API_URL}/company-partnership/admin/all?status=${status}`
            : `${API_URL}/company-partnership/admin/all`;
        return await axios.get(url, config);
    },

    getStats: async (token: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/company-partnership/admin/stats`, config);
    },

    updateApprovalStatus: async (token: string, id: string, payload: ApprovalPayload) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/company-partnership/admin/${id}/approval`, payload, config);
    },

    updateStatus: async (token: string, id: string, payload: { status: string; adminNotes?: string }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/company-partnership/admin/${id}/status`, payload, config);
    }
};

// Property Verification Admin Services
export const verificationAdminService = {
    getAllCases: async (token: string) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.get(`${API_URL}/admin/verification/cases?limit=500`, config);
    },

    updateStatus: async (token: string, id: string, payload: { status: string; remarks?: string; rejectionReason?: string }) => {
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };
        return await axios.patch(`${API_URL}/admin/verification/cases/${id}/status`, payload, config);
    }
};

// Mark any approved request as completed, or undo it (every service, one endpoint)
export const requestCompletionService = {
    complete: async (token: string, service: string, id: string, note?: string) =>
        axios.put(`${API_URL}/admin/requests/${service}/${id}/complete`, { note }, { headers: { Authorization: `Bearer ${token}` } }),

    reopen: async (token: string, service: string, id: string) =>
        axios.put(`${API_URL}/admin/requests/${service}/${id}/reopen`, {}, { headers: { Authorization: `Bearer ${token}` } })
};
