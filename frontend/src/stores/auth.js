// ========================================
// Authentication Store
// Pinia store for user authentication state
// ========================================

import { defineStore } from 'pinia';
import { apiRequest } from '../utils/api';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: null,
        refreshToken: null,
        loading: false,
        error: null
    }),

    getters: {
        isAuthenticated: (state) => !!state.token && !!state.user,
        hasPartner: (state) => state.user && state.user.partner_id !== null,
        userId: (state) => state.user?.user_id
    },

    actions: {
        /**
         * Initialize auth from localStorage
         */
        loadUserFromStorage() {
            const token = localStorage.getItem('token');
            const refreshToken = localStorage.getItem('refreshToken');
            const userStr = localStorage.getItem('user');

            if (token && refreshToken && userStr) {
                this.token = token;
                this.refreshToken = refreshToken;

                try {
                    this.user = JSON.parse(userStr);
                } catch (error) {
                    console.error('Failed to parse user data:', error);
                    this.logout();
                }
            }
        },

        /**
         * Register new user
         */
        async register(userData) {
            this.loading = true;
            this.error = null;

            try {
                const data = await apiRequest('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify(userData)
                });

                if (data.success) {
                    this.token = data.token;
                    this.refreshToken = data.refreshToken;
                    this.user = data.user;

                    // Save to localStorage
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('refreshToken', data.refreshToken);
                    localStorage.setItem('user', JSON.stringify(data.user));

                    this.loading = false;
                    return { success: true };
                } else {
                    this.error = data.message || 'ลงทะเบียนไม่สำเร็จ';
                    this.loading = false;
                    return { success: false, error: this.error };
                }
            } catch (error) {
                this.error = 'เกิดข้อผิดพลาดในการลงทะเบียน';
                this.loading = false;
                return { success: false, error: this.error };
            }
        },

        /**
         * Login user
         */
        async login(email, password) {
            this.loading = true;
            this.error = null;

            try {
                const data = await apiRequest('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                if (data.success) {
                    this.token = data.token;
                    this.refreshToken = data.refreshToken;
                    this.user = data.user;

                    // Save to localStorage
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('refreshToken', data.refreshToken);
                    localStorage.setItem('user', JSON.stringify(data.user));

                    this.loading = false;
                    return { success: true };
                } else {
                    this.error = data.message || 'เข้าสู่ระบบไม่สำเร็จ';
                    this.loading = false;
                    return { success: false, error: this.error };
                }
            } catch (error) {
                this.error = 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ';
                this.loading = false;
                return { success: false, error: this.error };
            }
        },

        /**
         * Logout user
         */
        async logout() {
            try {
                // Call logout endpoint (optional, JWT is stateless)
                if (this.token) {
                    await apiRequest('/auth/logout', { method: 'POST' });
                }
            } catch (error) {
                console.error('Logout API failed:', error);
            } finally {
                // Clear state
                this.user = null;
                this.token = null;
                this.refreshToken = null;

                // Clear localStorage
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
            }
        },

        /**
         * Fetch current user data
         */
        async fetchUser() {
            try {
                const data = await apiRequest('/auth/me');

                if (data.success) {
                    this.user = data.user;
                    localStorage.setItem('user', JSON.stringify(data.user));
                    return true;
                }

                return false;
            } catch (error) {
                console.error('Failed to fetch user:', error);
                return false;
            }
        }
    }
});
