// ========================================
// API Utilities
// Centralized API request handling
// ========================================

// Use environment variable for API URL, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Make API request with automatic JWT injection
 */
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        // Handle 401 Unauthorized - token expired
        if (response.status === 401 && token) {
            // Try to refresh token
            const refreshed = await refreshToken();

            if (refreshed) {
                // Retry original request with new token
                const newToken = localStorage.getItem('token');
                headers['Authorization'] = `Bearer ${newToken}`;

                const retryResponse = await fetch(`${API_URL}${endpoint}`, {
                    ...options,
                    headers
                });

                return retryResponse.json();
            } else {
                // Refresh failed, redirect to login
                localStorage.clear();
                window.location.href = '/login';
                return null;
            }
        }

        return data;

    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

/**
 * Refresh access token using refresh token
 */
async function refreshToken() {
    try {
        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
            return false;
        }

        const response = await fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('refreshToken', data.refreshToken);
            return true;
        }

        return false;

    } catch (error) {
        console.error('Token refresh failed:', error);
        return false;
    }
}

export {
    apiRequest,
    refreshToken
};
