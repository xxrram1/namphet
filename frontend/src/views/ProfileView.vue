<template>
    <div class="profile-view bg-day">
        <!-- Hero Header -->
        <div class="profile-hero">
            <div class="container">
                <div class="hero-content">
                    <div class="profile-avatar">👤</div>
                    <h1 class="hero-title">{{ user?.display_name || 'ผู้ใช้' }}</h1>
                    <p class="hero-subtitle">@{{ user?.username || '-' }}</p>
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="container profile-content">
            <!-- Quick Info Card -->
            <div class="info-card glass">
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-icon">📧</span>
                        <div class="info-details">
                            <span class="info-label">อีเมล</span>
                            <span class="info-value">{{ user?.email || '-' }}</span>
                        </div>
                    </div>
                    <div v-if="partnerName" class="info-item">
                        <span class="info-icon">💕</span>
                        <div class="info-details">
                            <span class="info-label">คู่รัก</span>
                            <span class="info-value">{{ partnerName }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Stats Grid -->
            <div v-if="stats" class="stats-grid">
                <div class="stat-card glass">
                    <div class="stat-icon-wrap">🔥</div>
                    <div class="stat-details">
                        <div class="stat-value">{{ stats.current_streak }}</div>
                        <div class="stat-label">วัน Streak</div>
                    </div>
                </div>

                <div class="stat-card glass">
                    <div class="stat-icon-wrap">⚡</div>
                    <div class="stat-details">
                        <div class="stat-value">{{ stats.total_points }}</div>
                        <div class="stat-label">คะแนนรวม</div>
                    </div>
                </div>

                <div class="stat-card glass">
                    <div class="stat-icon-wrap">🌱</div>
                    <div class="stat-details">
                        <div class="stat-value">Level {{ stats.growth_stage }}</div>
                        <div class="stat-label">ระดับต้นไม้</div>
                    </div>
                </div>

                <div class="stat-card glass">
                    <div class="stat-icon-wrap">💬</div>
                    <div class="stat-details">
                        <div class="stat-value">{{ stats.message_count }}</div>
                        <div class="stat-label">ข้อความรัก</div>
                    </div>
                </div>
            </div>

            <!-- Settings Section -->
            <div class="settings-section">
                <div class="section-header">
                    <h3 class="section-title">⚙️ การตั้งค่า</h3>
                </div>

                <!-- Password Change -->
                <div class="password-card glass">
                    <div class="card-title">
                        <span class="title-icon">🔐</span>
                        <span>เปลี่ยนรหัสผ่าน</span>
                    </div>
                    <form @submit.prevent="changePassword" class="password-form">
                        <div class="form-group">
                            <label>รหัสผ่านปัจจุบัน</label>
                            <input v-model="passwordForm.currentPassword" type="password" class="form-input"
                                placeholder="กรอกรหัสผ่านเดิม" required />
                        </div>

                        <div class="form-group">
                            <label>รหัสผ่านใหม่</label>
                            <input v-model="passwordForm.newPassword" type="password" class="form-input"
                                placeholder="อย่างน้อย 6 ตัวอักษร" required minlength="6" />
                        </div>

                        <div class="form-group">
                            <label>ยืนยันรหัสผ่านใหม่</label>
                            <input v-model="passwordForm.confirmPassword" type="password" class="form-input"
                                placeholder="กรอกรหัสผ่านใหม่อีกครั้ง" required />
                        </div>

                        <div v-if="passwordError" class="error-message">{{ passwordError }}</div>
                        <div v-if="passwordSuccess" class="success-message">{{ passwordSuccess }}</div>

                        <button type="submit" class="btn btn-primary" :disabled="submitting">
                            {{ submitting ? 'กำลังเปลี่ยน...' : 'บันทึกการเปลี่ยนแปลง' }}
                        </button>
                    </form>
                </div>

                <!-- Logout -->
                <div class="logout-card glass">
                    <div class="logout-content">
                        <div>
                            <div class="logout-title">ออกจากระบบ</div>
                            <div class="logout-desc">ออกจากระบบในอุปกรณ์นี้</div>
                        </div>
                        <button class="btn btn-danger" @click="confirmLogout">ออกจากระบบ</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { apiRequest } from '../utils/api';

export default {
    name: 'ProfileView',
    setup() {
        const router = useRouter();
        const authStore = useAuthStore();

        const stats = ref(null);
        const partnerName = ref('');
        const submitting = ref(false);
        const passwordError = ref('');
        const passwordSuccess = ref('');

        const passwordForm = ref({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        });

        // Get user data from auth store
        const user = computed(() => authStore.user);

        // Fetch stats
        const fetchStats = async () => {
            try {
                const data = await apiRequest('/garden');

                if (data.success) {
                    stats.value = {
                        current_streak: data.garden.current_streak,
                        total_points: data.garden.energy_points + data.garden.happiness_points,
                        growth_stage: data.garden.growth_stage,
                        message_count: data.activities.filter(a =>
                            a.user_id === authStore.userId &&
                            a.activity_type === 'fertilizer'
                        ).length
                    };

                    // Get partner name
                    if (data.garden.partner1_name && data.garden.partner2_name) {
                        const names = [data.garden.partner1_name, data.garden.partner2_name];
                        const currentUserName = authStore.user?.display_name || '';
                        partnerName.value = names.find(name => name !== currentUserName) || '';
                    }
                }
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            }
        };

        // Change password
        const changePassword = async () => {
            passwordError.value = '';
            passwordSuccess.value = '';

            if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
                passwordError.value = 'รหัสผ่านใหม่ไม่ตรงกัน';
                return;
            }

            if (passwordForm.value.newPassword.length < 6) {
                passwordError.value = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
                return;
            }

            submitting.value = true;

            try {
                const data = await apiRequest('/change-password', {
                    method: 'POST',
                    body: JSON.stringify({
                        currentPassword: passwordForm.value.currentPassword,
                        newPassword: passwordForm.value.newPassword
                    })
                });

                if (data.success) {
                    passwordSuccess.value = 'เปลี่ยนรหัสผ่านสำเร็จ';
                    passwordForm.value = {
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: ''
                    };
                } else {
                    passwordError.value = data.message || 'เปลี่ยนรหัสผ่านไม่สำเร็จ';
                }
            } catch (error) {
                passwordError.value = 'เกิดข้อผิดพลาด กรุณาลองใหม่';
            } finally {
                submitting.value = false;
            }
        };

        // Logout
        const confirmLogout = async () => {
            if (confirm('คุณแน่ใจหรือไม่ว่าต้องการออกจากระบบ?')) {
                await authStore.logout();
                router.push('/login');
            }
        };

        onMounted(() => {
            fetchStats();
        });

        return {
            authStore,
            user,
            stats,
            partnerName,
            passwordForm,
            passwordError,
            passwordSuccess,
            submitting,
            changePassword,
            confirmLogout
        };
    }
};
</script>

<style scoped>
.profile-view {
    min-height: 100vh;
    padding-bottom: 90px;
}

/* Hero Header */
.profile-hero {
    background: linear-gradient(135deg, rgba(255, 182, 193, 0.3), rgba(180, 231, 206, 0.3));
    padding: var(--spacing-2xl) 0;
    text-align: center;
}

.hero-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-md);
}

.profile-avatar {
    width: 80px;
    height: 80px;
    border-radius: var(--radius-full);
    background: rgba(255, 255, 255, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
    box-shadow: var(--shadow-md);
}

.hero-title {
    font-size: 1.75rem;
    font-weight: 700;
    margin: 0;
    color: var(--color-text);
}

.hero-subtitle {
    font-size: 1rem;
    color: var(--color-text);
    margin: 0;
}

.profile-content {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xl);
    padding-top: var(--spacing-xl);
}

/* Info Card */
.info-card {
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
}

.info-grid {
    display: grid;
    gap: var(--spacing-md);
}

.info-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-md);
    background: rgba(255, 255, 255, 0.3);
    border-radius: var(--radius-lg);
}

.info-icon {
    font-size: 2rem;
    flex-shrink: 0;
}

.info-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.info-label {
    font-size: 0.75rem;
    text-transform: uppercase;
    color: var(--color-text);
    font-weight: 600;
}

.info-value {
    font-size: 1rem;
    color: var(--color-text);
    font-weight: 500;
}

/* Stats Grid */
.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--spacing-md);
}

.stat-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
    text-align: center;
    transition: all 0.3s ease;
}

.stat-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
}

.stat-icon-wrap {
    font-size: 3rem;
    margin-bottom: var(--spacing-sm);
}

.stat-details {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--color-primary);
}

.stat-label {
    font-size: 0.875rem;
    color: var(--color-text-light);
}

/* Settings Section */
.settings-section {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-lg);
}

.section-header {
    margin-bottom: var(--spacing-sm);
}

.section-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
}

/* Password Card */
.password-card {
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
}

.card-title {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-text);
    margin-bottom: var(--spacing-lg);
}

.title-icon {
    font-size: 1.5rem;
}

.password-form {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.form-group label {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--color-text);
}

.form-input {
    padding: var(--spacing-sm) var(--spacing-md);
    border: 2px solid var(--color-gray-medium);
    border-radius: var(--radius-md);
    font-size: 1rem;
    font-family: var(--font-secondary);
    transition: border-color 0.3s ease;
}

.form-input:focus {
    outline: none;
    border-color: var(--color-primary);
}

.error-message,
.success-message {
    padding: var(--spacing-sm);
    border-radius: var(--radius-md);
    font-size: 0.875rem;
    text-align: center;
}

.error-message {
    background: var(--color-error);
    color: white;
}

.success-message {
    background: var(--color-success);
    color: white;
}

/* Logout Card */
.logout-card {
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
    border: 2px solid rgba(255, 183, 183, 0.3);
}

.logout-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-md);
    flex-wrap: wrap;
}

.logout-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-text);
    margin-bottom: 0.25rem;
}

.logout-desc {
    font-size: 0.875rem;
    color: var(--color-text-light);
}

.btn-danger {
    background: var(--color-error);
    color: white;
    border: none;
    padding: var(--spacing-sm) var(--spacing-lg);
    border-radius: var(--radius-md);
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
}

.btn-danger:hover {
    background: #ff9b9b;
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
}

/* Responsive */
@media (max-width: 640px) {
    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .logout-content {
        flex-direction: column;
        align-items: stretch;
    }

    .btn-danger {
        width: 100%;
    }
}
</style>
```
