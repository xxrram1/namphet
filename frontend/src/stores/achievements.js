// ========================================
// Achievement Store
// Pinia store for achievements data
// ========================================

import { defineStore } from 'pinia';
import { apiRequest } from '../utils/api';

export const useAchievementStore = defineStore('achievements', {
    state: () => ({
        achievements: [],
        loading: false,
        newAchievements: []
    }),

    getters: {
        unlockedCount: (state) => state.achievements.filter(a => a.unlocked).length,
        totalCount: (state) => state.achievements.length,
        hasNewAchievements: (state) => state.newAchievements.length > 0
    },

    actions: {
        /**
         * Fetch all achievements with unlock status
         */
        async fetchAchievements() {
            this.loading = true;

            try {
                const data = await apiRequest('/achievements');

                if (data.success) {
                    this.achievements = data.achievements;
                    return true;
                }

                return false;
            } catch (error) {
                console.error('Failed to fetch achievements:', error);
                return false;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Check for newly unlocked achievements
         */
        async checkAchievements() {
            try {
                const data = await apiRequest('/achievements/check', {
                    method: 'POST'
                });

                if (data.success && data.newAchievements.length > 0) {
                    this.newAchievements = data.newAchievements;

                    // Refresh achievement list
                    await this.fetchAchievements();

                    return data.newAchievements;
                }

                return [];
            } catch (error) {
                console.error('Failed to check achievements:', error);
                return [];
            }
        },

        /**
         * Clear new achievements notification
         */
        clearNewAchievements() {
            this.newAchievements = [];
        }
    }
});
