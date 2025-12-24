<template>
    <div class="auth-page bg-day">
        <div class="auth-container">
            <!-- Logo/Header -->
            <div class="auth-header">
                <h1 class="auth-title text-gradient">🌱 สวนความรัก</h1>
                <p class="auth-subtitle">เข้าสู่ระบบเพื่อดูแลสวนของคุณ</p>
            </div>

            <!-- Login Form -->
            <div class="auth-card glass-strong">
                <form @submit.prevent="handleLogin">
                    <!-- Email Input -->
                    <div class="input-group">
                        <label for="email" class="input-label">อีเมล</label>
                        <input id="email" v-model="email" type="email" class="input-field" placeholder="your@email.com"
                            required autocomplete="email" />
                    </div>

                    <!-- Password Input -->
                    <div class="input-group">
                        <label for="password" class="input-label">รหัสผ่าน</label>
                        <input id="password" v-model="password" type="password" class="input-field"
                            placeholder="••••••••" required autocomplete="current-password" />
                    </div>

                    <!-- Error Message -->
                    <div v-if="error" class="error-message">
                        {{ error }}
                    </div>

                    <!-- Submit Button -->
                    <button type="submit" class="btn btn-primary btn-large" :disabled="loading">
                        <span v-if="!loading">เข้าสู่ระบบ</span>
                        <span v-else>กำลังเข้าสู่ระบบ...</span>
                    </button>
                </form>

                <!-- Register Link -->
                <div class="auth-footer">
                    <p>ยังไม่มีบัญชี?</p>
                    <router-link to="/register" class="link">สมัครสมาชิก</router-link>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

export default {
    name: 'LoginView',
    setup() {
        const router = useRouter();
        const authStore = useAuthStore();

        const email = ref('');
        const password = ref('');
        const loading = ref(false);
        const error = ref('');

        const handleLogin = async () => {
            if (!email.value || !password.value) {
                error.value = 'กรุณากรอกอีเมลและรหัสผ่าน';
                return;
            }

            loading.value = true;
            error.value = '';

            const result = await authStore.login(email.value, password.value);

            if (result.success) {
                // Redirect based on partner status
                if (authStore.hasPartner) {
                    router.push('/');
                } else {
                    router.push('/link-partner');
                }
            } else {
                error.value = result.error || 'เข้าสู่ระบบไม่สำเร็จ';
                loading.value = false;
            }
        };

        return {
            email,
            password,
            loading,
            error,
            handleLogin
        };
    }
};
</script>

<style scoped>
.auth-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-md);
}

.auth-container {
    width: 100%;
    max-width: 400px;
}

.auth-header {
    text-align: center;
    margin-bottom: var(--spacing-lg);
}

.auth-title {
    font-size: 2.5rem;
    margin-bottom: var(--spacing-xs);
    color: var(--color-text);
    font-weight: 700;
}

.auth-subtitle {
    font-size: 1rem;
    color: var(--color-text);
}

.auth-card {
    padding: var(--spacing-xl);
    border-radius: var(--radius-xl);
}

.input-group {
    margin-bottom: var(--spacing-md);
}

.input-label {
    display: block;
    margin-bottom: var(--spacing-xs);
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--color-text);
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
    box-shadow: 0 0 0 3px rgba(255, 182, 193, 0.2);
}

.error-message {
    background: var(--color-error);
    color: white;
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-md);
    margin-bottom: var(--spacing-md);
    font-size: 0.875rem;
    text-align: center;
}

.btn-large {
    width: 100%;
    margin-top: var(--spacing-sm);
}

.auth-footer {
    margin-top: var(--spacing-lg);
    text-align: center;
    font-size: 0.875rem;
}

.auth-footer p {
    display: inline;
    color: var(--color-text);
}

.link {
    color: var(--color-primary);
    text-decoration: none;
    font-weight: 600;
    margin-left: var(--spacing-xs);
    transition: color var(--transition-fast);
}

.link:hover {
    color: var(--color-primary-dark);
    text-decoration: underline;
}
</style>
