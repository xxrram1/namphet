<template>
    <div :class="['app-container', currentGradient]">
        <!-- Top bar buttons -->
        <div class="top-bar">
            <button class="btn btn-achievements glass" @click="showAchievementModal = true">
                <span class="achievement-icon">🏆</span>
                <span v-if="achievementStore.unlockedCount > 0" class="achievement-count">
                    {{ achievementStore.unlockedCount }}
                </span>
            </button>
            <button class="btn btn-logout" @click="logout">ออกจากระบบ</button>
        </div>

        <!-- Achievement Unlock Notification -->
        <AchievementUnlock v-if="currentUnlock" :achievement="currentUnlock" :show="showUnlockNotification" />

        <!-- Chat button with badge -->
        <div class="chat-button-container">
            <button class="btn btn-chat glass" @click="openChat">
                <span class="chat-icon">💬</span>
                <span v-if="messageStore.hasUnread" class="unread-badge">
                    {{ messageStore.unreadCount }}
                </span>
            </button>
        </div>

        <!-- Notification Toast -->
        <transition name="slide-down">
            <div v-if="notification" class="notification-toast glass-strong" @click="handleNotificationClick">
                <div class="toast-icon">💌</div>
                <div class="toast-content">
                    <p class="toast-title">{{ notification.title }}</p>
                    <p class="toast-message">{{ notification.message }}</p>
                </div>
                <button class="toast-close" @click.stop="clearNotification">✕</button>
            </div>
        </transition>

        <!-- Header -->
        <header class="header">
            <div class="container">
                <h1 class="title text-gradient">{{ gardenName }}</h1>
                <p class="subtitle">🌱 เติบโตไปพร้อมกับความรักของเรา</p>
            </div>
        </header>

        <!-- Main Garden View -->
        <main class="main-content container">
            <!-- Loading state -->
            <div v-if="!gardenData.plant_id && !loadError" class="loading">
                กำลังโหลดสวน...
            </div>

            <!-- Error state -->
            <div v-else-if="loadError" class="error-state">
                <p>{{ loadError }}</p>
                <button class="btn btn-primary" @click="fetchGardenData">ลองอีกครั้ง</button>
            </div>

            <!-- Garden content -->
            <template v-else>
                <!-- Glass Dome with Plant -->
                <div class="garden-dome glass">
                    <div class="plant-container">
                        <div class="plant-emoji float pulse">
                            {{ plantEmoji }}
                        </div>
                        <div class="growth-stage-label">
                            Level {{ gardenData.growth_stage }}
                            <button class="info-btn" @click="showGrowthInfo = true" title="ดูข้อมูลเลเวล">
                                ⓘ
                            </button>
                        </div>
                    </div>

                    <!-- Floating Hearts Animation -->
                    <div v-if="showHearts" class="hearts-container">
                        <div v-for="i in 5" :key="i" class="heart">💕</div>
                    </div>

                    <!-- Floating Water Drops Animation -->
                    <div v-if="showWaterDrops" class="water-drops-container">
                        <div v-for="i in 5" :key="i" class="water-drop">💧</div>
                    </div>
                </div>

                <!-- Stats Section - Inline Badges -->
                <div class="stats-badges">
                    <div class="badge-item">
                        <span class="badge-icon">🔥</span>
                        <span class="badge-value">{{ gardenData.current_streak }}</span>
                        <span class="badge-label">Streak</span>
                    </div>
                    <div class="badge-item">
                        <span class="badge-icon">⚡</span>
                        <span class="badge-value">{{ gardenData.energy_points }}</span>
                        <span class="badge-label">Energy</span>
                    </div>
                    <div class="badge-item">
                        <span class="badge-icon">💕</span>
                        <span class="badge-value">{{ gardenData.happiness_points }}</span>
                        <span class="badge-label">Love</span>
                    </div>
                </div>

                <!-- Action Cards -->
                <div class="action-cards">
                    <button class="action-card glass" @click="waterPlant" :disabled="actionLoading || hasWateredToday">
                        <div class="action-icon">💧</div>
                        <div class="action-info">
                            <div class="action-title">รดน้ำ</div>
                            <div class="action-desc">{{ hasWateredToday ? 'รดแล้ววันนี้' : 'ดูแลต้นไม้' }}</div>
                        </div>
                        <div class="action-progress">{{ gardenData.water_level }}%</div>
                    </button>

                    <button class="action-card glass" @click="showMessageModal = true" :disabled="actionLoading">
                        <div class="action-icon">💌</div>
                        <div class="action-info">
                            <div class="action-title">ส่งความรัก</div>
                            <div class="action-desc">ฝากข้อความหวาน</div>
                        </div>
                        <div class="action-progress">{{ gardenData.sunlight_level }}%</div>
                    </button>
                </div>

                <!-- Points Display -->
                <div class="points-display glass-strong">
                    <div class="point-item">
                        <span class="point-icon">⚡</span>
                        <span class="point-label">พลังงาน</span>
                        <span class="point-value">{{ gardenData.energy_points }}</span>
                    </div>
                    <div class="point-item">
                        <span class="point-icon">❤️</span>
                        <span class="point-label">ความสุข</span>
                        <span class="point-value">{{ gardenData.happiness_points }}</span>
                    </div>
                    <div class="point-item">
                        <span class="point-icon">🔥</span>
                        <span class="point-label">Streak</span>
                        <span class="point-value">{{ gardenData.current_streak }} วัน</span>
                    </div>
                </div>

                <!-- Recent Activities -->
                <div class="activities-section">
                    <div class="section-header">
                        <h3 class="section-title">กิจกรรมล่าสุด</h3>
                    </div>
                    <div v-if="recentActivities.length === 0" class="empty-state">
                        <p>ยังไม่มีกิจกรรม</p>
                        <small>เริ่มดูแลสวนกันเถอะ!</small>
                    </div>
                    <div v-else class="activities-list">
                        <div v-for="activity in recentActivities" :key="activity.activity_id"
                            class="activity-item glass">
                            <div class="activity-icon">{{ getActivityIcon(activity.activity_type) }}</div>
                            <div class="activity-content">
                                <div class="activity-header">
                                    <span class="activity-user">{{ activity.user_name }}</span>
                                    <span class="activity-action">{{ getActivityText(activity.activity_type) }}</span>
                                    <span v-if="activity.is_dual_action" class="dual-badge">✨ ทำร่วมกัน</span>
                                </div>
                                <span v-if="activity.message_content" class="activity-message">{{
                                    activity.message_content }}</span>
                            </div>
                            <span class="activity-time">{{ formatTime(activity.created_at) }}</span>
                        </div>
                    </div>
                </div>
            </template>
        </main>

        <!-- Message Modal -->
        <transition name="modal">
            <div v-if="showMessageModal" class="modal-overlay" @click="showMessageModal = false">
                <div class="modal-content glass-strong" @click.stop>
                    <h3 class="modal-title">ส่งข้อความหวานๆ 💌</h3>
                    <textarea v-model="loveMessage" class="message-input"
                        placeholder="พิมพ์ข้อความหวานๆ ให้คนพิเศษของคุณ..." rows="5"></textarea>
                    <div class="modal-buttons">
                        <button class="btn btn-secondary" @click="sendLoveMessage">
                            ส่งความรัก ✨
                        </button>
                        <button class="btn" style="background: #E1E1E3" @click="showMessageModal = false">
                            ยกเลิก
                        </button>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Growth Info Modal -->
        <transition name="modal">
            <div v-if="showGrowthInfo" class="modal-overlay" @click="showGrowthInfo = false">
                <div class="modal-content glass-strong" @click.stop style="max-width: 500px;">
                    <h3 class="modal-title">🌱 ระดับการเติบโต</h3>
                    <p class="modal-subtitle">ต้นไม้จะเติบโตตาม Streak ที่สะสม</p>

                    <div class="growth-stages-list">
                        <div v-for="stage in growthStages" :key="stage.level"
                            :class="['stage-item', { 'current': stage.level === gardenData.growth_stage, 'completed': stage.level < gardenData.growth_stage }]">
                            <div class="stage-icon">{{ stage.emoji }}</div>
                            <div class="stage-info">
                                <div class="stage-name">{{ stage.name }}</div>
                                <div class="stage-requirement">
                                    <span v-if="stage.streak > 0">
                                        ต้องการ Streak {{ stage.streak }} วัน
                                    </span>
                                    <span v-else class="stage-start">เริ่มต้น</span>
                                </div>
                            </div>
                            <div v-if="stage.level === gardenData.growth_stage" class="stage-badge">
                                ⭐ ปัจจุบัน
                            </div>
                            <div v-else-if="stage.level < gardenData.growth_stage" class="stage-badge completed-badge">
                                ✓
                            </div>
                        </div>
                    </div>

                    <div class="current-streak-info">
                        <span class="streak-icon">🔥</span>
                        <span class="streak-text">Streak ปัจจุบัน: <strong>{{ gardenData.current_streak }}
                                วัน</strong></span>
                    </div>

                    <button class="btn btn-primary" @click="showGrowthInfo = false"
                        style="width: 100%; margin-top: 1rem;">
                        เข้าใจแล้ว
                    </button>
                </div>
            </div>
        </transition>

        <!-- Chat Modal -->
        <ChatModal :show="showChatModal" @close="showChatModal = false" />

        <!-- Achievement Modal -->
        <AchievementModal :show="showAchievementModal" @close="showAchievementModal = false" />
    </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useMessageStore } from '../stores/messages';
import { useAchievementStore } from '../stores/achievements';
import { apiRequest } from '../utils/api';
import ChatModal from '../components/ChatModal.vue';
import AchievementModal from '../components/AchievementModal.vue';
import AchievementUnlock from '../components/AchievementUnlock.vue';

export default {
    name: 'GardenView',
    components: {
        ChatModal,
        AchievementModal,
        AchievementUnlock
    },
    setup() {
        const router = useRouter();
        const authStore = useAuthStore();
        const messageStore = useMessageStore();
        const achievementStore = useAchievementStore();

        const actionLoading = ref(false);
        const showMessageModal = ref(false);
        const showChatModal = ref(false);
        const showGrowthInfo = ref(false);
        const showAchievementModal = ref(false);
        const showUnlockNotification = ref(false);
        const currentUnlock = ref(null);
        const loveMessage = ref('');
        const notification = ref(null);
        const showHearts = ref(false);
        const showWaterDrops = ref(false);
        const loadError = ref('');

        const gardenData = ref({
            plant_id: null,
            growth_stage: 1,
            water_level: 0,
            sunlight_level: 0,
            energy_points: 0,
            happiness_points: 0,
            current_streak: 0,
            partner1_name: '',
            partner2_name: ''
        });

        const recentActivities = ref([]);
        const todayActions = ref([]);
        let refreshInterval = null;
        let messageCheckInterval = null;

        // Growth stages with requirements
        const growthStages = [
            { level: 1, emoji: '🌰', name: 'เมล็ดพันธุ์', streak: 0 },
            { level: 2, emoji: '🌱', name: 'ต้นอ่อน', streak: 3 },
            { level: 3, emoji: '🌿', name: 'ต้นกล้า', streak: 7 },
            { level: 4, emoji: '🪴', name: 'ต้นไม้เล็ก', streak: 14 },
            { level: 5, emoji: '🌸', name: 'ออกดอกครั้งแรก', streak: 21 },
            { level: 6, emoji: '🌺', name: 'ดอกบาน', streak: 30 },
            { level: 7, emoji: '🌻', name: 'ทานตะวัน', streak: 45 },
            { level: 8, emoji: '🌷', name: 'ทิวลิป', streak: 60 },
            { level: 9, emoji: '🌹', name: 'กุหลาบ', streak: 90 },
            { level: 10, emoji: '🌳', name: 'ต้นไม้ใหญ่', streak: 100 }
        ];

        // Computed
        const gardenName = computed(() => {
            if (!gardenData.value.partner1_name) return 'สวนความรัก';
            return `${gardenData.value.partner1_name} & ${gardenData.value.partner2_name}'s Sanctuary`;
        });

        const currentGradient = computed(() => {
            const hour = new Date().getHours();
            if (hour >= 5 && hour < 10) return 'bg-dawn';
            if (hour >= 10 && hour < 17) return 'bg-day';
            if (hour >= 17 && hour < 20) return 'bg-dusk';
            return 'bg-night';
        });

        const plantEmoji = computed(() => {
            const stage = gardenData.value.growth_stage;
            const emojis = ['🌰', '🌱', '🌿', '🪴', '🌸', '🌺', '🌻', '🌷', '🌹', '🌳'];
            return emojis[stage - 1] || '🌱';
        });

        const hasWateredToday = computed(() => {
            return todayActions.value.some(
                action => action.user_id === authStore.userId && action.activity_type === 'water'
            );
        });

        // Methods
        const fetchGardenData = async () => {
            try {
                loadError.value = '';
                const data = await apiRequest('/garden');

                if (data.success) {
                    gardenData.value = {
                        ...data.garden,
                        total_points: data.garden.energy_points + data.garden.happiness_points
                    };
                    recentActivities.value = data.activities.slice(0, 10);
                    todayActions.value = data.todayActions || [];
                } else {
                    loadError.value = data.message || 'ไม่สามารถโหลดข้อมูลสวนได้';
                }
            } catch (error) {
                console.error('Error fetching garden:', error);
                loadError.value = 'เกิดข้อผิดพลาดในการโหลดข้อมูล';
            }
        };

        const waterPlant = async () => {
            if (actionLoading.value || hasWateredToday.value) return;

            actionLoading.value = true;
            showWaterDrops.value = true;

            try {
                const data = await apiRequest('/water', {
                    method: 'POST'
                });

                if (data.success) {
                    showNotification(data.message, 'success');
                    await fetchGardenData();

                    // Check for new achievements
                    await checkAchievements();
                } else {
                    showNotification(data.message || data.error, 'error');
                }
            } catch (error) {
                console.error('Error watering plant:', error);
                showNotification('เกิดข้อผิดพลาด กรุณาลองใหม่', 'error');
            } finally {
                actionLoading.value = false;
                setTimeout(() => {
                    showWaterDrops.value = false;
                }, 2000);
            }
        };

        const sendLoveMessage = async () => {
            if (actionLoading.value) return;

            actionLoading.value = true;
            showHearts.value = true;

            try {
                const data = await apiRequest('/fertilize', {
                    method: 'POST',
                    body: JSON.stringify({ message: loveMessage.value })
                });

                if (data.success) {
                    showNotification(data.message, 'success');
                    showMessageModal.value = false;
                    loveMessage.value = '';
                    await fetchGardenData();

                    // Check for new achievements
                    await checkAchievements();
                } else {
                    showNotification(data.error || data.message, 'error');
                }
            } catch (error) {
                console.error('Error sending message:', error);
                showNotification('เกิดข้อผิดพลาด กรุณาลองใหม่', 'error');
            } finally {
                actionLoading.value = false;
                setTimeout(() => {
                    showHearts.value = false;
                }, 2000);
            }
        };

        const showNotification = (message, type = 'info') => {
            notification.value = { message, type };
            setTimeout(() => {
                notification.value = null;
            }, 4000);
        };

        const getActivityIcon = (type) => {
            const icons = {
                water: '💧',
                fertilizer: '💕',
                message: '💌',
                milestone: '🌟'
            };
            return icons[type] || '📝';
        };

        const getActivityText = (type) => {
            const texts = {
                water: 'รดน้ำต้นไม้',
                fertilizer: 'ส่งความรัก',
                message: 'ส่งข้อความ',
                milestone: 'ต้นไม้เติบโต'
            };
            return texts[type] || 'ทำกิจกรรม';
        };

        const formatTime = (timestamp) => {
            const date = new Date(timestamp);
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);

            if (diffMins < 1) return 'เมื่อสักครู่';
            if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;

            const diffHours = Math.floor(diffMins / 60);
            if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;

            const diffDays = Math.floor(diffHours / 24);
            return `${diffDays} วันที่แล้ว`;
        };

        const logout = async () => {
            await authStore.logout();
            router.push('/login');
        };

        // Chat and Notification Functions
        const openChat = () => {
            showChatModal.value = true;
            messageStore.markAsRead();
        };

        const toastNotification = ref(null);

        const showToastNotification = (title, message) => {
            toastNotification.value = { title, message };
            setTimeout(() => {
                toastNotification.value = null;
            }, 5000);
        };

        const clearNotification = () => {
            toastNotification.value = null;
        };

        const handleNotificationClick = () => {
            clearNotification();
            openChat();
        };

        // Achievement Functions
        const checkAchievements = async () => {
            const newAchievements = await achievementStore.checkAchievements();

            if (newAchievements.length > 0) {
                // Show unlock notification for first achievement
                currentUnlock.value = newAchievements[0];
                showUnlockNotification.value = true;

                // Hide after 5 seconds
                setTimeout(() => {
                    showUnlockNotification.value = false;
                    currentUnlock.value = null;
                }, 5000);
            }
        };

        const checkNewMessages = async () => {
            const newMessage = await messageStore.checkNewMessages();
            if (newMessage && !newMessage.is_me) {
                // Show notification for partner's message
                showToastNotification(
                    `${newMessage.sender_name} ส่งข้อความใหม่`,
                    newMessage.message.substring(0, 50) + (newMessage.message.length > 50 ? '...' : '')
                );
            }
        };

        // Lifecycle
        onMounted(() => {
            fetchGardenData();
            messageStore.loadLastCheckTime();
            messageStore.fetchMessages();

            // Auto refresh every 30 seconds
            refreshInterval = setInterval(fetchGardenData, 30000);

            // Check for new messages every 30 seconds
            messageCheckInterval = setInterval(checkNewMessages, 30000);
        });

        onUnmounted(() => {
            if (refreshInterval) {
                clearInterval(refreshInterval);
            }
            if (messageCheckInterval) {
                clearInterval(messageCheckInterval);
            }
        });

        return {
            messageStore,
            achievementStore,
            actionLoading,
            showMessageModal,
            showChatModal,
            showGrowthInfo,
            showAchievementModal,
            showUnlockNotification,
            currentUnlock,
            loveMessage,
            notification: toastNotification,
            showHearts,
            showWaterDrops,
            loadError,
            gardenData,
            recentActivities,
            todayActions,
            growthStages,
            gardenName,
            currentGradient,
            plantEmoji,
            hasWateredToday,
            waterPlant,
            sendLoveMessage,
            getActivityIcon,
            getActivityText,
            formatTime,
            logout,
            fetchGardenData,
            openChat,
            handleNotificationClick,
            clearNotification
        };
    }
};
</script>

<style scoped>
/* Using same styles as original App.vue */
.app-container {
    min-height: 100vh;
    padding: var(--spacing-md) 0;
    transition: background var(--transition-slow);
    position: relative;
}

/* Top Bar */
.top-bar {
    position: absolute;
    top: var(--spacing-md);
    right: var(--spacing-md);
    z-index: 100;
    display: flex;
    gap: var(--spacing-sm);
}

.btn-achievements {
    padding: var(--spacing-xs) var(--spacing-md);
    background: rgba(255, 255, 255, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.5);
    border-radius: var(--radius-md);
    font-size: 0.875rem;
    cursor: pointer;
    transition: all var(--transition-fast);
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.btn-achievements:hover {
    background: rgba(255, 255, 255, 0.6);
    transform: translateY(-2px);
}

.achievement-icon {
    font-size: 1.25rem;
}

.achievement-count {
    background: var(--color-success);
    color: white;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.125rem 0.375rem;
    border-radius: var(--radius-sm);
}

.btn-logout {
    padding: var(--spacing-xs) var(--spacing-md);
    background: rgba(255, 255, 255, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.5);
    border-radius: var(--radius-md);
    font-size: 0.875rem;
    cursor: pointer;
    transition: all var(--transition-fast);
}

.btn-logout:hover {
    background: rgba(255, 255, 255, 0.5);
}

.loading,
.error-state {
    text-align: center;
    padding: var(--spacing-xl);
    font-size: 1.125rem;
}

.error-state {
    color: var(--color-error);
}

.error-state .btn {
    margin-top: var(--spacing-md);
}

/* Reuse all other styles from original App.vue */
.header {
    padding: var(--spacing-lg) 0;
    text-align: center;
}

.title {
    font-size: 2rem;
    margin-bottom: var(--spacing-xs);
}

.subtitle {
    font-size: 1rem;
    color: var(--color-gray-dark);
    font-weight: 300;
}

.main-content {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-lg);
    padding-bottom: var(--spacing-xl);
}

.garden-dome {
    position: relative;
    padding: var(--spacing-xl);
    border-radius: var(--radius-xl);
    min-height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.plant-container {
    text-align: center;
    z-index: 2;
}

.plant-emoji {
    font-size: 8rem;
    display: block;
    filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.15));
}

.growth-stage-label {
    margin-top: var(--spacing-sm);
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--color-primary);
    background: rgba(255, 255, 255, 0.8);
    padding: var(--spacing-xs) var(--spacing-md);
    border-radius: var(--radius-lg);
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-xs);
}

.info-btn {
    background: var(--color-primary);
    color: white;
    border: none;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    font-size: 0.875rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all var(--transition-fast);
}

.info-btn:hover {
    background: var(--color-primary-dark);
    transform: scale(1.1);
}

/* Growth Info Modal */
.modal-subtitle {
    text-align: center;
    color: var(--color-gray-dark);
    font-size: 0.875rem;
    margin-bottom: var(--spacing-lg);
}

.growth-stages-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-md);
    max-height: 400px;
    overflow-y: auto;
}

.stage-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-md);
    background: rgba(255, 255, 255, 0.3);
    border-radius: var(--radius-md);
    border: 2px solid transparent;
    transition: all var(--transition-fast);
}

.stage-item.current {
    background: linear-gradient(135deg, rgba(255, 182, 193, 0.2), rgba(255, 155, 174, 0.2));
    border-color: var(--color-primary);
    box-shadow: 0 4px 12px rgba(255, 182, 193, 0.3);
}

.stage-item.completed {
    opacity: 0.7;
}

.stage-icon {
    font-size: 2.5rem;
    flex-shrink: 0;
}

.stage-info {
    flex: 1;
}

.stage-name {
    font-weight: 600;
    font-size: 1.125rem;
    color: var(--color-text);
    margin-bottom: 0.25rem;
}

.stage-requirement {
    font-size: 0.875rem;
    color: var(--color-gray-dark);
}

.stage-start {
    color: var(--color-success);
    font-weight: 600;
}

.stage-badge {
    background: var(--color-primary);
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: var(--radius-lg);
    font-size: 0.75rem;
    font-weight: 600;
    flex-shrink: 0;
}

.completed-badge {
    background: var(--color-success);
}

.current-streak-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-xs);
    padding: var(--spacing-md);
    background: linear-gradient(135deg, rgba(255, 182, 193, 0.1), rgba(255, 155, 174, 0.1));
    border-radius: var(--radius-md);
    border: 1px solid var(--color-primary);
}

.streak-icon {
    font-size: 1.5rem;
}

.streak-text {
    font-size: 1rem;
    color: var(--color-text);
}

.streak-text strong {
    color: var(--color-primary);
    font-size: 1.125rem;
}

.hearts-container,
.water-drops-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
}

.heart,
.water-drop {
    position: absolute;
    font-size: 2rem;
    animation: floatUp 2s ease-out forwards;
}

.heart:nth-child(1),
.water-drop:nth-child(1) {
    left: 20%;
    animation-delay: 0s;
}

.heart:nth-child(2),
.water-drop:nth-child(2) {
    left: 40%;
    animation-delay: 0.2s;
}

.heart:nth-child(3),
.water-drop:nth-child(3) {
    left: 50%;
    animation-delay: 0.4s;
}

.heart:nth-child(4),
.water-drop:nth-child(4) {
    left: 60%;
    animation-delay: 0.6s;
}

.heart:nth-child(5),
.water-drop:nth-child(5) {
    left: 80%;
    animation-delay: 0.8s;
}

@keyframes floatUp {
    0% {
        bottom: 0;
        opacity: 1;
        transform: scale(0) rotate(0deg);
    }

    50% {
        opacity: 1;
        transform: scale(1) rotate(180deg);
    }

    100% {
        bottom: 100%;
        opacity: 0;
        transform: scale(0.5) rotate(360deg);
    }
}

.stats-section {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md);
}

.stat-card {
    padding: var(--spacing-md);
    border-radius: var(--radius-lg);
}

.stat-header {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-sm);
}

.stat-icon {
    font-size: 1.5rem;
}

.stat-label {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--color-gray-dark);
}

.stat-value {
    text-align: right;
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-primary);
    margin-top: var(--spacing-xs);
}

/* Stats Badges - Inline */
.stats-badges {
    display: flex;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-xl);
    flex-wrap: wrap;
    justify-content: center;
}

.badge-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm) var(--spacing-lg);
    background: rgba(255, 255, 255, 0.4);
    backdrop-filter: blur(10px);
    border-radius: var(--radius-full);
    box-shadow: var(--shadow-sm);
}

.badge-icon {
    font-size: 1.5rem;
}

.badge-value {
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--color-primary);
}

.badge-label {
    font-size: 0.875rem;
    color: var(--color-text);
    font-weight: 500;
}

/* Action Cards */
.action-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-2xl);
}

.action-card {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
    border: none;
    cursor: pointer;
    transition: all var(--transition-fast);
    text-align: left;
    background: rgba(255, 255, 255, 0.3);
}

.action-card:hover:not(:disabled) {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
    background: rgba(255, 255, 255, 0.4);
}

.action-card:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.action-icon {
    font-size: 3rem;
    flex-shrink: 0;
}

.action-info {
    flex: 1;
}

.action-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-text);
    margin-bottom: 0.25rem;
}

.action-desc {
    font-size: 0.875rem;
    color: var(--color-text);
}

.action-progress {
    font-size: 1rem;
    font-weight: 700;
    color: var(--color-primary);
    padding: var(--spacing-sm) var(--spacing-md);
    background: rgba(255, 182, 193, 0.2);
    border-radius: var(--radius-lg);
}

/* Activities Section */
.activities-section {
    margin-top: var(--spacing-2xl);
}

.section-header {
    margin-bottom: var(--spacing-lg);
}

.section-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
}

.empty-state {
    text-align: center;
    padding: var(--spacing-2xl);
    color: var(--color-text-light);
}

.empty-state p {
    margin: 0 0 var(--spacing-sm) 0;
    font-size: 1rem;
}

.empty-state small {
    font-size: 0.875rem;
}

.activities-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
}

.activity-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-md);
    border-radius: var(--radius-lg);
}

.activity-icon {
    font-size: 2rem;
    flex-shrink: 0;
}

.activity-content {
    flex: 1;
    min-width: 0;
}

.activity-header {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    flex-wrap: wrap;
    margin-bottom: 0.25rem;
}

.activity-user {
    font-weight: 600;
    color: var(--color-primary);
}

.activity-action {
    color: var(--color-text);
}

.dual-badge {
    font-size: 0.75rem;
    padding: 0.125rem 0.5rem;
    background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
    color: white;
    border-radius: var(--radius-full);
}

.activity-message {
    display: block;
    font-size: 0.875rem;
    color: var(--color-text-light);
    font-style: italic;
    margin-top: 0.25rem;
}

.activity-time {
    font-size: 0.75rem;
    color: var(--color-text-light);
    flex-shrink: 0;
}

/* Points Display - Keep for compatibility */
.points-display {
    display: flex;
    justify-content: space-around;
    padding: var(--spacing-md);
    border-radius: var(--radius-lg);
}

.point-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
}

.point-icon {
    font-size: 1.5rem;
}

.point-label {
    font-size: 0.75rem;
    color: var(--color-gray-dark);
}

.point-value {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-text);
}

.action-buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md);
    margin-top: var(--spacing-md);
}

.btn-icon {
    font-size: 1.5rem;
}

.btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.notification {
    position: fixed;
    top: var(--spacing-lg);
    left: 50%;
    transform: translateX(-50%);
    padding: var(--spacing-md) var(--spacing-lg);
    border-radius: var(--radius-lg);
    background: var(--color-white);
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    max-width: 90%;
    text-align: center;
    font-weight: 500;
}

.notification.success {
    background: var(--color-success);
    color: white;
}

.notification.error {
    background: var(--color-error);
    color: white;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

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
    z-index: 999;
    padding: var(--spacing-md);
}

.modal-content {
    width: 100%;
    max-width: 400px;
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
}

.modal-title {
    margin-bottom: var(--spacing-md);
    text-align: center;
    color: var(--color-primary);
}

.message-input {
    width: 100%;
    padding: var(--spacing-md);
    border: 2px solid var(--color-gray-medium);
    border-radius: var(--radius-md);
    font-family: var(--font-secondary);
    font-size: 1rem;
    resize: vertical;
    margin-bottom: var(--spacing-md);
}

.message-input:focus {
    outline: none;
    border-color: var(--color-primary);
}

.modal-buttons {
    display: flex;
    gap: var(--spacing-sm);
}

.modal-buttons .btn {
    flex: 1;
}

.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.activities-section {
    margin-top: var(--spacing-lg);
}

.section-title {
    margin-bottom: var(--spacing-md);
    text-align: center;
    color: var(--color-text);
}

.activities-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
}

.activity-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-md);
}

.activity-icon {
    font-size: 1.5rem;
}

.activity-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
}

.activity-user {
    font-weight: 600;
    font-size: 0.875rem;
    color: var(--color-text);
}

.activity-action {
    font-size: 0.75rem;
    color: var(--color-gray-dark);
}

.dual-badge {
    display: inline-block;
    font-size: 0.7rem;
    color: var(--color-primary);
    font-weight: 600;
}

.activity-time {
    font-size: 0.75rem;
    color: var(--color-gray-dark);
    white-space: nowrap;
}

@media (max-width: 640px) {
    .plant-emoji {
        font-size: 6rem;
    }

    .action-buttons {
        grid-template-columns: 1fr;
    }
}
</style>
