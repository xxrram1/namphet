<template>
    <div class="auth-page bg-day">
        <div class="container" style="max-width: 700px;">
            <!-- Header -->
            <div class="auth-header">
                <div class="header-icon">💑</div>
                <h1 class="auth-title text-gradient">เชื่อมโยงกับคู่รัก</h1>
                <p class="auth-subtitle">สร้างสวนความรักร่วมกัน</p>
            </div>

            <!-- How it works -->
            <div class="info-card glass">
                <div class="info-icon">💡</div>
                <div class="info-content">
                    <h4>วิธีการทำงาน</h4>
                    <ol class="steps-list">
                        <li>ส่งคำขอโดยใส่ <strong>อีเมลของคู่รัก</strong></li>
                        <li>คู่รักต้อง <strong>สมัครสมาชิก</strong>ด้วยอีเมลนั้น</li>
                        <li>คู่รักจะเห็นคำขอของคุณและ<strong>ยอมรับ</strong>ได้ที่นี่</li>
                        <li>เริ่มปลูกสวนด้วยกัน! 🌱</li>
                    </ol>
                    <p class="note">
                        <span class="note-icon">📌</span>
                        <strong>หมายเหตุ:</strong> ระบบส่งคำขอเป็นอีเมลผ่านเว็บไซต์ไม่ได้ผ่านอีเมลจริง
                    </p>
                </div>
            </div>

            <!-- Send Request Section -->
            <div class="partner-card glass-strong">
                <div class="card-header">
                    <span class="card-icon">💌</span>
                    <h3>ส่งคำขอเชื่อมโยง</h3>
                </div>

                <form @submit.prevent="sendRequest">
                    <div class="input-group">
                        <label for="partner_email" class="input-label">
                            <span class="label-icon">📧</span>
                            อีเมลของคู่รัก
                        </label>
                        <input id="partner_email" v-model="partnerEmail" type="email" class="input-field"
                            placeholder="partner@example.com" required />
                        <small class="input-hint">อีเมลที่คู่รักจะใช้สมัครสมาชิก</small>
                    </div>

                    <div v-if="sendError" class="error-message">
                        <span class="msg-icon">❌</span>
                        {{ sendError }}
                    </div>
                    <div v-if="sendSuccess" class="success-message">
                        <span class="msg-icon">✅</span>
                        {{ sendSuccess }}
                    </div>

                    <button type="submit" class="btn btn-primary btn-large" :disabled="sending">
                        <span class="btn-icon">💕</span>
                        <span v-if="!sending">ส่งคำขอ</span>
                        <span v-else>กำลังส่ง...</span>
                    </button>
                </form>
            </div>

            <!--  Pending Requests Section -->
            <div v-if="requests.length > 0" class="partner-card glass-strong mt-lg">
                <div class="card-header">
                    <span class="card-icon">📬</span>
                    <h3>คำขอที่รอการตอบรับ</h3>
                </div>
                <div class="requests-list">
                    <div v-for="request in requests" :key="request.request_id" class="request-item glass">
                        <div class="request-avatar">
                            <span class="avatar-emoji">👤</span>
                        </div>
                        <div class="request-info">
                            <p class="requester-name">{{ request.requester_name }}</p>
                            <p class="requester-email">{{ request.requester_email }}</p>
                            <p class="request-date">
                                <span class="date-icon">📅</span>
                                {{ formatDate(request.created_at) }}
                            </p>
                        </div>
                        <div class="request-actions">
                            <button class="btn btn-success" @click="acceptRequest(request.request_id)"
                                :disabled="processing">
                                <span class="btn-icon">✓</span>
                                ยอมรับ
                            </button>
                            <button class="btn btn-reject" @click="rejectRequest(request.request_id)"
                                :disabled="processing">
                                <span class="btn-icon">✕</span>
                                ปฏิเสธ
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- No Requests Message -->
            <div v-else class="partner-card glass mt-lg">
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p class="empty-text">ยังไม่มีคำขอที่รอการตอบรับ</p>
                    <p class="empty-subtext">เมื่อมีคนส่งคำขอมา คุณจะเห็นที่นี่</p>
                </div>
            </div>

            <!-- Logout Button -->
            <div class="mt-lg" style="text-align: center;">
                <button class="btn" style="background: var(--color-gray-medium)" @click="logout">
                    ออกจากระบบ
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { apiRequest } from '../utils/api';

export default {
    name: 'PartnerLinkView',
    setup() {
        const router = useRouter();
        const authStore = useAuthStore();

        const partnerEmail = ref('');
        const requests = ref([]);
        const sending = ref(false);
        const processing = ref(false);
        const sendError = ref('');
        const sendSuccess = ref('');

        const fetchRequests = async () => {
            try {
                const data = await apiRequest('/partner/requests');
                if (data.success) {
                    requests.value = data.requests;
                }
            } catch (error) {
                console.error('Failed to fetch requests:', error);
            }
        };

        const sendRequest = async () => {
            sendError.value = '';
            sendSuccess.value = '';
            sending.value = true;

            try {
                const data = await apiRequest('/partner/request', {
                    method: 'POST',
                    body: JSON.stringify({ email: partnerEmail.value })
                });

                if (data.success) {
                    sendSuccess.value = data.message;
                    partnerEmail.value = '';
                } else {
                    sendError.value = data.message || 'ส่งคำขอไม่สำเร็จ';
                }
            } catch (error) {
                sendError.value = 'เกิดข้อผิดพลาดในการส่งคำขอ';
            } finally {
                sending.value = false;
            }
        };

        const acceptRequest = async (requestId) => {
            if (!confirm('ยืนยันการยอมรับคำขอ?')) return;

            processing.value = true;

            try {
                const data = await apiRequest(`/partner/accept/${requestId}`, {
                    method: 'POST'
                });

                if (data.success) {
                    // Update user data
                    await authStore.fetchUser();

                    alert(data.message);
                    router.push('/');
                } else {
                    alert(data.message || 'ยอมรับคำขอไม่สำเร็จ');
                }
            } catch (error) {
                alert('เกิดข้อผิดพลาด');
            } finally {
                processing.value = false;
            }
        };

        const rejectRequest = async (requestId) => {
            if (!confirm('ยืนยันการปฏิเสธคำขอ?')) return;

            processing.value = true;

            try {
                const data = await apiRequest(`/partner/reject/${requestId}`, {
                    method: 'POST'
                });

                if (data.success) {
                    await fetchRequests();
                }
            } catch (error) {
                alert('เกิดข้อผิดพลาด');
            } finally {
                processing.value = false;
            }
        };

        const formatDate = (dateStr) => {
            const date = new Date(dateStr);
            return date.toLocaleDateString('th-TH', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        };

        const logout = async () => {
            await authStore.logout();
            router.push('/login');
        };

        onMounted(() => {
            fetchRequests();
        });

        return {
            partnerEmail,
            requests,
            sending,
            processing,
            sendError,
            sendSuccess,
            sendRequest,
            acceptRequest,
            rejectRequest,
            formatDate,
            logout
        };
    }
};
</script>

<style scoped>
.auth-page {
    min-height: 100vh;
    padding: var(--spacing-xl) var(--spacing-md);
}

.auth-header {
    text-align: center;
    margin-bottom: var(--spacing-xl);
}

.header-icon {
    font-size: 4rem;
    margin-bottom: var(--spacing-sm);
    animation: float 3s ease-in-out infinite;
}

.auth-title {
    font-size: 2.25rem;
    margin-bottom: var(--spacing-xs);
}

.auth-subtitle {
    font-size: 1.125rem;
    color: var(--color-gray-dark);
}

/* Info Card */
.info-card {
    padding: var(--spacing-lg);
    border-radius: var(--radius-lg);
    margin-bottom: var(--spacing-lg);
    display: flex;
    gap: var(--spacing-md);
    align-items: flex-start;
}

.info-icon {
    font-size: 2.5rem;
    flex-shrink: 0;
}

.info-content {
    flex: 1;
}

.info-content h4 {
    color: var(--color-primary);
    margin-bottom: var(--spacing-sm);
    font-size: 1.125rem;
}

.steps-list {
    margin: 0 0 var(--spacing-md) var(--spacing-md);
    padding: 0;
    color: var(--color-text);
}

.steps-list li {
    margin-bottom: var(--spacing-xs);
    line-height: 1.6;
}

.note {
    background: rgba(255, 182, 193, 0.1);
    border-left: 3px solid var(--color-primary);
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-sm);
    font-size: 0.875rem;
    display: flex;
    align-items: flex-start;
    gap: var(--spacing-xs);
}

.note-icon {
    font-size: 1.125rem;
    flex-shrink: 0;
}

/* Partner Cards */
.partner-card {
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
    margin-bottom: var(--spacing-md);
}

.card-header {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-md);
}

.card-icon {
    font-size: 1.75rem;
}

.card-header h3 {
    margin: 0;
    color: var(--color-primary);
    font-size: 1.25rem;
}

/* Input Group */
.input-group {
    margin-bottom: var(--spacing-md);
}

.input-label {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-xs);
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--color-text);
}

.label-icon {
    font-size: 1.125rem;
}

.input-field {
    width: 100%;
    padding: var(--spacing-sm) var(--spacing-md);
    border: 2px solid var(--color-gray-medium);
    border-radius: var(--radius-md);
    font-size: 1rem;
    font-family: var(--font-secondary);
    transition: all var(--transition-normal);
}

.input-field:focus {
    outline: none;
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(255, 182, 193, 0.15);
}

.input-hint {
    display: block;
    margin-top: var(--spacing-xs);
    font-size: 0.8125rem;
    color: var(--color-gray-dark);
}

/* Requests List */
.requests-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
}

.request-item {
    display: flex;
    align-items: center;
    padding: var(--spacing-md);
    border-radius: var(--radius-lg);
    gap: var(--spacing-md);
    transition: transform var(--transition-fast);
}

.request-item:hover {
    transform: translateY(-2px);
}

.request-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.avatar-emoji {
    font-size: 2rem;
}

.request-info {
    flex: 1;
}

.requester-name {
    font-weight: 700;
    font-size: 1.25rem;
    margin-bottom: 0.25rem;
    color: var(--color-text);
}

.requester-email {
    font-size: 0.9375rem;
    color: var(--color-gray-dark);
    margin-bottom: 0.25rem;
}

.request-date {
    font-size: 0.8125rem;
    color: var(--color-gray-dark);
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.date-icon {
    font-size: 0.875rem;
}

.request-actions {
    display: flex;
    gap: var(--spacing-sm);
    flex-shrink: 0;
}

.btn-success {
    background: var(--color-success);
    color: white;
}

.btn-success:hover {
    background: #27ae60;
}

.btn-reject {
    background: var(--color-error);
    color: white;
}

.btn-reject:hover {
    background: #c0392b;
}

.btn-icon {
    font-size: 1.125rem;
    margin-right: 0.25rem;
}

/* Messages */
.error-message,
.success-message {
    padding: var(--spacing-md);
    border-radius: var(--radius-md);
    margin-bottom: var(--spacing-md);
    text-align: center;
    font-size: 0.9375rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-xs);
}

.error-message {
    background: var(--color-error);
    color: white;
}

.success-message {
    background: var(--color-success);
    color: white;
}

.msg-icon {
    font-size: 1.25rem;
}

/* Empty State */
.empty-state {
    text-align: center;
    padding: var(--spacing-xl);
}

.empty-icon {
    font-size: 4rem;
    margin-bottom: var(--spacing-md);
    opacity: 0.5;
}

.empty-text {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-gray-dark);
    margin-bottom: var(--spacing-xs);
}

.empty-subtext {
    font-size: 0.9375rem;
    color: var(--color-gray-medium);
}

/* Responsive */
@media (max-width: 640px) {
    .info-card {
        flex-direction: column;
        text-align: center;
    }

    .info-icon {
        align-self: center;
    }

    .steps-list {
        text-align: left;
    }

    .request-item {
        flex-direction: column;
        text-align: center;
    }

    .request-avatar {
        align-self: center;
    }

    .request-info {
        text-align: center;
    }

    .request-date {
        justify-content: center;
    }

    .request-actions {
        width: 100%;
    }

    .request-actions button {
        flex: 1;
    }
}
</style>
