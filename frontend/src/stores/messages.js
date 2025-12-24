// ========================================
// Message Store
// Pinia store for chat messages
// ========================================

import { defineStore } from 'pinia';
import { apiRequest } from '../utils/api';

export const useMessageStore = defineStore('messages', {
    state: () => ({
        messages: [],
        unreadCount: 0,
        lastCheckTime: null,
        loading: false
    }),

    getters: {
        hasUnread: (state) => state.unreadCount > 0
    },

    actions: {
        /**
         * Fetch all messages
         */
        async fetchMessages() {
            this.loading = true;

            try {
                const data = await apiRequest('/messages');

                if (data.success) {
                    this.messages = data.messages;
                    return true;
                }

                return false;
            } catch (error) {
                console.error('Failed to fetch messages:', error);
                return false;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Check for new messages since last check
         */
        async checkNewMessages() {
            try {
                const data = await apiRequest('/messages');

                if (data.success && data.messages.length > 0) {
                    const oldCount = this.messages.length;
                    this.messages = data.messages;

                    // If we have more messages than before, there are new ones
                    if (data.messages.length > oldCount) {
                        const newCount = data.messages.length - oldCount;
                        this.unreadCount += newCount;

                        // Return the newest message for notification
                        return data.messages[data.messages.length - 1];
                    }
                }

                return null;
            } catch (error) {
                console.error('Failed to check new messages:', error);
                return null;
            }
        },

        /**
         * Mark messages as read
         */
        markAsRead() {
            this.unreadCount = 0;
            this.lastCheckTime = new Date().toISOString();
            localStorage.setItem('lastMessageCheck', this.lastCheckTime);
        },

        /**
         * Load last check time from storage
         */
        loadLastCheckTime() {
            const stored = localStorage.getItem('lastMessageCheck');
            if (stored) {
                this.lastCheckTime = stored;
            }
        }
    }
});
