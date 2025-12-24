// ========================================
// Vue Router Configuration
// Route definitions and navigation guards
// ========================================

import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/LoginView.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/RegisterView.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/link-partner',
        name: 'LinkPartner',
        component: () => import('../views/PartnerLinkView.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/garden',
        name: 'Garden',
        component: () => import('../views/GardenView.vue'),
        meta: { requiresAuth: true, requiresPartner: true }
    },
    {
        path: '/market',
        name: 'Market',
        component: () => import('../views/MarketView.vue'),
        meta: { requiresAuth: true, requiresPartner: true }
    },
    {
        path: '/profile',
        name: 'Profile',
        component: () => import('../views/ProfileView.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/',
        redirect: '/garden'
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

// Navigation guards
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore();

    // Requires authentication
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next('/login');
        return;
    }

    // Requires guest (not logged in)
    if (to.meta.requiresGuest && authStore.isAuthenticated) {
        // Redirect based on partner status
        if (authStore.hasPartner) {
            next('/garden');
        } else {
            next('/link-partner');
        }
        return;
    }

    // Requires partner
    if (to.meta.requiresPartner && !authStore.hasPartner) {
        next('/link-partner');
        return;
    }

    next();
});

export default router;
