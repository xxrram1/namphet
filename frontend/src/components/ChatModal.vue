<template>
    <transition name="modal">
        <div v-if="show" class="modal-overlay" @click="$emit('close')">
            <div class="chat-modal glass-strong" @click.stop>
                <!-- Header -->
                <div class="chat-header">
                    <h3>💬 ข้อความความรัก</h3>
                    <button class="close-btn" @click="$emit('close')">✕</button>
                </div>

                <!-- Messages -->
                <div ref="messagesContainer" class="messages-container">
                    <div v-if="loading" class="loading-state">
                        <span class="loading-spinner">⏳</span>
                        <p>กำลังโหลดข้อความ...</p>
                    </div>

                    <div v-else-if="messages.length === 0" class="empty-state">
                        <span class="empty-icon">💌</span>
                        <p>ยังไม่มีข้อความ</p>
                        <small>ส่งข้อความรักให้คู่รักของคุณสิ!</small>
                    </div>

                    <div v-else class="messages-list">
                        <div v-for="msg in messages" :key="msg.message_id"
                            :class="['message-bubble', msg.is_me ? 'me' : 'partner']">
                            <div class="message-header">
                                <span class="sender-name">{{ msg.sender_name }}</span>
                                <span class="message-time">{{ formatTime(msg.sent_at) }}</span>
                            </div>
                            <div class="message-content">{{ msg.message }}</div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="chat-footer">
                    <p class="hint">ส่งข้อความได้ผ่านปุ่ม "ส่งความรัก" ในหน้าสวน 💕</p>
                </div>
            </div>
        </div>
    </transition>
</template>

<script>
import { ref, watch, nextTick, computed } from 'vue';
import { useMessageStore } from '../stores/messages';

export default {
    name: 'ChatModal',
    props: {
        show: {
            type: Boolean,
            required: true
        }
    },
    emits: ['close'],
    setup(props) {
        const messageStore = useMessageStore();
        const messagesContainer = ref(null);

        const messages = computed(() => messageStore.messages);
        const loading = computed(() => messageStore.loading);

        const formatTime = (timestamp) => {
            const date = new Date(timestamp);
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);

            if (diffMins < 1) return 'เมื่อสักครู่';
            if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;

            const diffHours = Math.floor(diffMins / 60);
            if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;

            // Show date and time for older messages
            return date.toLocaleString('th-TH', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        };

        const scrollToBottom = () => {
            nextTick(() => {
                if (messagesContainer.value) {
                    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
                }
            });
        };

        // Watch for modal opening
        watch(() => props.show, async (newVal) => {
            if (newVal) {
                await messageStore.fetchMessages();
                messageStore.markAsRead();
                scrollToBottom();
            }
        });

        // Watch for new messages
        watch(messages, () => {
            scrollToBottom();
        });

        return {
            messages,
            loading,
            messagesContainer,
            formatTime
        };
    }
};
</script>

<style scoped>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: var(--spacing-md);
}

.chat-modal {
    width: 100%;
    max-width: 500px;
    max-height: 80vh;
    border-radius: var(--radius-xl);
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

/* Header */
.chat-header {
    padding: var(--spacing-md) var(--spacing-lg);
    border-bottom: 1px solid rgba(255, 255, 255, 0.3);
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.chat-header h3 {
    margin: 0;
    color: var(--color-primary);
    font-size: 1.25rem;
}

.close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    color: var(--color-gray-dark);
    cursor: pointer;
    padding: 0.25rem;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-sm);
    transition: all var(--transition-fast);
}

.close-btn:hover {
    background: rgba(0, 0, 0, 0.1);
    color: var(--color-error);
}

/* Messages Container */
.messages-container {
    flex: 1;
    overflow-y: auto;
    padding: var(--spacing-lg);
    min-height: 300px;
    max-height: 500px;
}

.loading-state,
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--color-gray-dark);
    text-align: center;
}

.loading-spinner {
    font-size: 3rem;
    margin-bottom: var(--spacing-sm);
    animation: pulse 1.5s ease-in-out infinite;
}

.empty-icon {
    font-size: 4rem;
    margin-bottom: var(--spacing-md);
    opacity: 0.5;
}

.empty-state small {
    color: var(--color-gray-medium);
    font-size: 0.875rem;
    margin-top: var(--spacing-xs);
}

/* Messages List */
.messages-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
}

/* Message Bubbles */
.message-bubble {
    max-width: 75%;
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-lg);
    animation: slideIn 0.3s ease-out;
}

.message-bubble.partner {
    align-self: flex-start;
    background: linear-gradient(135deg, #FFE5EC 0%, #FFD4E5 100%);
    border-bottom-left-radius: 4px;
}

.message-bubble.me {
    align-self: flex-end;
    background: linear-gradient(135deg, #D4F1F4 0%, #B4E7CE 100%);
    border-bottom-right-radius: 4px;
    text-align: right;
}

.message-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-xs);
    gap: var(--spacing-sm);
}

.sender-name {
    font-weight: 600;
    font-size: 0.875rem;
    color: var(--color-primary);
}

.message-time {
    font-size: 0.75rem;
    color: var(--color-gray-dark);
}

.message-content {
    font-size: 1rem;
    line-height: 1.5;
    color: var(--color-text);
    word-wrap: break-word;
}

/* Footer */
.chat-footer {
    padding: var(--spacing-md) var(--spacing-lg);
    border-top: 1px solid rgba(255, 255, 255, 0.3);
    text-align: center;
}

.hint {
    margin: 0;
    font-size: 0.875rem;
    color: var(--color-gray-dark);
}

/* Animations */
@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.chat-modal {
    transition: transform 0.3s ease;
}

.modal-enter-from .chat-modal,
.modal-leave-to .chat-modal {
    transform: scale(0.9);
}

/* Scrollbar */
.messages-container::-webkit-scrollbar {
    width: 6px;
}

.messages-container::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: var(--radius-sm);
}

.messages-container::-webkit-scrollbar-thumb {
    background: var(--color-primary);
    border-radius: var(--radius-sm);
}

/* Responsive */
@media (max-width: 640px) {
    .chat-modal {
        max-width: 100%;
        max-height: 90vh;
    }

    .message-bubble {
        max-width: 85%;
    }
}
</style>
