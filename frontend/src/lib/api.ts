/**
 * API Client Utility
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: any;
    token?: string;
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<{ data: T | null; error: string | null }> {
    const { method = 'GET', body, token } = options;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        });

        const data = await res.json();

        if (!res.ok) {
            return { data: null, error: data.error || 'Request failed' };
        }

        return { data, error: null };
    } catch (error) {
        return { data: null, error: 'Network error' };
    }
}

// Auth API
export const authAPI = {
    login: (username: string, password: string) =>
        apiRequest<{ token: string; user: any }>('/api/auth/login', {
            method: 'POST',
            body: { username, password },
        }),

    register: (username: string, email: string, password: string) =>
        apiRequest<{ token: string; user: any }>('/api/auth/register', {
            method: 'POST',
            body: { username, email, password },
        }),

    getUser: (token: string) =>
        apiRequest<any>('/api/auth/me', { token }),
};

// Challenges API
export const challengesAPI = {
    list: (token: string) =>
        apiRequest<any[]>('/api/challenges', { token }),

    get: (id: string, token: string) =>
        apiRequest<any>(`/api/challenges/${id}`, { token }),

    submit: (id: string, flag: string, token: string) =>
        apiRequest<{ success: boolean; message: string }>(`/api/challenges/${id}/submit`, {
            method: 'POST',
            body: { flag },
            token,
        }),
};

// Marketplace API
export const marketplaceAPI = {
    getProducts: () =>
        apiRequest<any[]>('/api/marketplace/products'),

    checkout: (productId: number, phoneNumber: string, deliveryAddress: string, token: string) =>
        apiRequest<{ success: boolean; orderId: number; message: string }>(
            `/api/marketplace/checkout/${productId}`,
            {
                method: 'POST',
                body: { phoneNumber, deliveryAddress, paymentMethod: 'mpesa' },
                token,
            }
        ),

    getOrders: (token: string) =>
        apiRequest<any[]>('/api/marketplace/orders', { token }),
};
