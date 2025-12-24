<template>
    <transition name="modal">
        <div v-if="show" class="modal-overlay" @click="$emit('close')">
            <div class="achievements-modal glass-strong" @click.stop>
                <!-- Header -->
                <div class="modal-header">
                    <h3 class="modal-title">🏆 Achievements</h3>
                    <p class="progress-text">
                        {{ achievementStore.unlockedCount }} / {{ achievementStore.totalCount }} ปลดล็อกแล้ว
                    </p>
                    <button class="close-btn" @click="$emit('close')">✕</button>
                </div>

                <!-- Achievements List -->
                <div class="achievements-list">
                    <div v-if="loading" class="loading-state">
                        <span class="loading-spinner">⏳</span>
                        <p>กำลังโหลด...</p>
                    </div>

                    <div v-else-if="achievements.length === 0" class="empty-state">
                        <p>ยังไม่มี achievements</p>
                    </div>

                    <div v-else class="achievement-grid">
                        <div v-for="achievement in achievements" :key="achievement.id"
                            :class="['achievement-card', { 'unlocked': achievement.unlocked, 'locked': !achievement.unlocked }]">
                            <div class="achievement-icon">{{ achievement.icon }}</div>
                            <div class="achievement-info">
                                <h4 class="achievement-title">{{ achievement.title }}</h4>
                                <p class="achievement-desc">{{ achievement.description }}</p>
                                <div class="achievement-requirement">
                                    {{ getRequirementText(achievement) }}
                                </div>
                            </div>
                            <div v-if="achievement.unlocked" class="unlock-badge">
                                <span class="badge-icon">✓</span>
                                <span class="unlock-date">{{ formatDate(achievement.unlocked_at) }}</span>
                            </div>
                            <div v-else class="locked-overlay">🔒</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script>
import { computed, watch } from 'vue';
import { useAchievementStore } from '../stores/achievements';

export default {
    name: 'AchievementModal',
    props: {
        show: {
            type: Boolean,
            required: true
        }
    },
    emits: ['close'],
    setup(props) {
        const achievementStore = useAchievementStore();

        const achievements = computed(() => achievementStore.achievements);
        const loading = computed(() => achievementStore.loading);

        const getRequirementText = (achievement) => {
            const typeMap = {
                'streak': 'Streak',
                'points': 'คะแนน',
                'messages': 'ข้อความ',
                'activities': 'กิจกรรม'
            };

            return `${typeMap[achievement.requirement_type] || ''} ${achievement.requirement_value}`;
        };

        const formatDate = (dateStr) => {
            if (!dateStr) return '';
            const date = new Date(dateStr);
            return date.toLocaleDateString('th-TH', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        };

        // Fetch when modal opens
        watch(() => props.show, async (newVal) => {
            if (newVal) {
                await achievementStore.fetchAchievements();
            }
        });

        return {
            achievementStore,
            achievements,
            loading,
            getRequirementText,
            formatDate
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
    z-index: 1002;
    padding: var(--spacing-md);
}

.achievements-modal {
    width: 100%;
    max-width: 600px;
    max-height: 85vh;
    border-radius: var(--radius-xl);
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

/* Header */
.modal-header {
    padding: var(--spacing-lg);
    border-bottom: 1px solid rgba(255, 255, 255, 0.3);
    position: relative;
}

.modal-title {
    margin: 0 0 var(--spacing-xs) 0;
    color: var(--color-primary);
    font-size: 1.5rem;
}

.progress-text {
    margin: 0;
    font-size: 0.875rem;
    color: var(--color-gray-dark);
}

.close-btn {
    position: absolute;
    top: var(--spacing-md);
    right: var(--spacing-md);
    background: none;
    border: none;
    font-size: 1.5rem;
    color: var(--color-gray-dark);
    cursor: pointer;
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

/* Achievements List */
.achievements-list {
    flex: 1;
    overflow-y: auto;
    padding: var(--spacing-lg);
}

.loading-state,
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-xl);
    color: var(--color-gray-dark);
}

.loading-spinner {
    font-size: 3rem;
    margin-bottom: var(--spacing-sm);
    animation: pulse 1.5s ease-in-out infinite;
}

.achievement-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: var(--spacing-md);
}

.achievement-card {
    position: relative;
    padding: var(--spacing-md);
    border-radius: var(--radius-lg);
    border: 2px solid transparent;
    transition: all var(--transition-normal);
    background: rgba(255, 255, 255, 0.3);
}

.achievement-card.unlocked {
    border-color: var(--color-success);
    background: linear-gradient(135deg, rgba(180, 231, 206, 0.2), rgba(157, 212, 184, 0.2));
    box-shadow: 0 4px 12px rgba(180, 231, 206, 0.3);
}

.achievement-card.locked {
    opacity: 0.6;
}

.achievement-icon {
    font-size: 3rem;
    text-align: center;
    margin-bottom: var(--spacing-sm);
}

.achievement-info {
    text-align: center;
}

.achievement-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-text);
    margin: 0 0 var(--spacing-xs) 0;
}

.achievement-desc {
    font-size: 0.875rem;
    color: var(--color-gray-dark);
    margin: 0 0 var(--spacing-xs) 0;
}

.achievement-requirement {
    font-size: 0.8125rem;
    color: var(--color-primary);
    font-weight: 600;
}

.unlock-badge {
    margin-top: var(--spacing-sm);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
}

.badge-icon {
    font-size: 1.5rem;
    color: var(--color-success);
}

.unlock-date {
    font-size: 0.75rem;
    color: var(--color-gray-dark);
}

.locked-overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 2.5rem;
    opacity: 0.3;
    pointer-events: none;
}

/* Animations */
.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

/* Mobile */
@media (max-width: 640px) {
    .achievement-grid {
        grid-template-columns: 1fr;
    }
}
</style>
