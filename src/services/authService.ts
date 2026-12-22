const API_URL = 'http://localhost:5000/api';

interface SignupData {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    confirmPassword: string;
}

interface SigninData {
    email: string;
    password: string;
}

interface AuthResponse {
    success: boolean;
    message?: string;
    data?: {
        user: any;
        token: string;
    };
    error?: string;
    errors?: Array<{ field: string; message: string }>;
}

export const authService = {
    async signup(data: SignupData): Promise<AuthResponse> {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: {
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

    async signin(data: SigninData): Promise<AuthResponse> {
        const response = await fetch(`${API_URL}/auth/signin`, {
            method: 'POST',
            headers: {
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

    async getMe(token: string): Promise<AuthResponse> {
        const response = await fetch(`${API_URL}/auth/me`, {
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

    async logout(token: string): Promise<AuthResponse> {
        const response = await fetch(`${API_URL}/auth/logout`, {
            method: 'POST',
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
    }
};
