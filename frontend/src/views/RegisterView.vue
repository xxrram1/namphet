<template>
    <div class="auth-page bg-day">
        <div class="auth-container">
            <!-- Logo/Header -->
            <div class="auth-header">
                <h1 class="auth-title text-gradient">🌱 สวนความรัก</h1>
                <p class="auth-subtitle">สร้างบัญชีและเริ่มต้นปลูกสวนของคุณ</p>
            </div>

            <!-- Register Form -->
            <div class="auth-card glass-strong">
                <form @submit.prevent="handleRegister">
                    <!-- Display Name Input -->
                    <div class="input-group">
                        <label for="display_name" class="input-label">ชื่อแสดง</label>
                        <input id="display_name" v-model="formData.display_name" type="text" class="input-field"
                            placeholder="ชื่อของคุณ" required />
                    </div>

                    <!-- Username Input -->
                    <div class="input-group">
                        <label for="username" class="input-label">ชื่อผู้ใช้</label>
                        <input id="username" v-model="formData.username" type="text" class="input-field"
                            placeholder="username" required minlength="3" />
                        <small class="input-hint">อย่างน้อย 3 ตัวอักษร</small>
                    </div>

                    <!-- Email Input -->
                    <div class="input-group">
                        <label for="email" class="input-label">อีเมล</label>
                        <input id="email" v-model="formData.email" type="email" class="input-field"
                            placeholder="your@email.com" required autocomplete="email" />
                    </div>

                    <!-- Password Input -->
                    <div class="input-group">
                        <label for="password" class="input-label">รหัสผ่าน</label>
                        <input id="password" v-model="formData.password" type="password" class="input-field"
                            placeholder="••••••••" required minlength="8" />
                        <small class="input-hint">อย่างน้อย 8 ตัวอักษร</small>
                    </div>

                    <!-- Confirm Password Input -->
                    <div class="input-group">
                        <label for="confirm_password" class="input-label">ยืนยันรหัสผ่าน</label>
                        <input id="confirm_password" v-model="confirmPassword" type="password" class="input-field"
                            placeholder="••••••••" required />
                    </div>

                    <!-- Error Message -->
                    <div v-if="error" class="error-message">
                        {{ error }}
                    </div>

                    <!-- Success Message -->
                    <div v-if="success" class="success-message">
                        {{ success }}
                    </div>

                    <!-- Submit Button -->
                    <button type="submit" class="btn btn-primary btn-large" :disabled="loading">
                        <span v-if="!loading">สมัครสมาชิก</span>
                        <span v-else>กำลังสมัคร...</span>
                    </button>
                </form>

                <!-- Login Link -->
                <div class="auth-footer">
                    <p>มีบัญชีอยู่แล้ว?</p>
                    <router-link to="/login" class="link">เข้าสู่ระบบ</router-link>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

export default {
    name: 'RegisterView',
    setup() {
        const router = useRouter();
        const authStore = useAuthStore();

        const formData = reactive({
            username: '',
            display_name: '',
            email: '',
            password: ''
        });

        const confirmPassword = ref('');
        const loading = ref(false);
        const error = ref('');
        const success = ref('');

        const handleRegister = async () => {
            error.value = '';
            success.value = '';

            // Validation
            if (formData.password !== confirmPassword.value) {
                error.value = 'รหัสผ่านไม่ตรงกัน';
                return;
            }

            if (formData.password.length < 8) {
                error.value = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
                return;
            }

            if (formData.username.length < 3) {
                error.value = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร';
                return;
            }

            loading.value = true;

            const result = await authStore.register(formData);

            if (result.success) {
                success.value = 'สมัครสมาชิกสำเร็จ! กำลังนำคุณไปหน้าเชื่อมโยงคู่รัก...';

                setTimeout(() => {
                    router.push('/link-partner');
                }, 1500);
            } else {
                error.value = result.error || 'สมัครสมาชิกไม่สำเร็จ';
                loading.value = false;
            }
        };

        return {
            formData,
            confirmPassword,
            loading,
            error,
            success,
            handleRegister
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
    max-width: 450px;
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

.input-hint {
    display: block;
    margin-top: 0.25rem;
    font-size: 0.75rem;
    color: var(--color-text);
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

.success-message {
    background: var(--color-success);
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
