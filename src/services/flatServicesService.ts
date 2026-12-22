import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// New Flat Purchase
export const createNewFlatPurchaseRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/new-purchase`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Resale Flat Purchase
export const createResaleFlatPurchaseRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/resale-purchase`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Ready-to-Move Flat
export const createReadyToMoveRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/ready-to-move`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Under-Construction Flat
export const createUnderConstructionRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/under-construction`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Investment Flat
export const createInvestmentFlatRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/investment`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Flat Sale
// Accepts FormData (fields + "photos" files) or a plain object
export const createFlatSaleRequest = async (data: FormData | Record<string, unknown>, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/sale`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Exclusive Sale
export const createExclusiveSaleRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/exclusive-sale`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Flat Rent - Tenant
export const createFlatRentTenantRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/rent-tenant`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Flat Rent - Landlord
export const createFlatRentLandlordRequest = async (data: any, token: string) => {
    const response = await axios.post(`${API_URL}/flat-services/rent-landlord`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

// Get My Flat Cases
export const getMyFlatCases = async (token: string, filters?: { subService?: string; status?: string }) => {
    const params = new URLSearchParams();
    if (filters?.subService) params.append('subService', filters.subService);
    if (filters?.status) params.append('status', filters.status);

    const response = await axios.get(`${API_URL}/flat-services/my-cases?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

export const flatServicesService = {
    createNewFlatPurchaseRequest,
    createResaleFlatPurchaseRequest,
    createReadyToMoveRequest,
    createUnderConstructionRequest,
    createInvestmentFlatRequest,
    createFlatSaleRequest,
    createExclusiveSaleRequest,
    createFlatRentTenantRequest,
    createFlatRentLandlordRequest,
    getMyFlatCases
};

export default flatServicesService;
