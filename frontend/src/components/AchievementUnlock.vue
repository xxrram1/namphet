<template>
    <transition name="slide-up">
        <div v-if="show" class="achievement-unlock glass-strong">
            <div class="unlock-content">
                <div class="unlock-icon">🎉</div>
                <h3 class="unlock-title">Achievement Unlocked!</h3>
                <div class="achievement-badge">
                    <span class="badge-icon">{{ achievement.icon }}</span>
                    <div class="badge-info">
                        <p class="badge-title">{{ achievement.title }}</p>
                        <p class="badge-desc">{{ achievement.description }}</p>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script>
export default {
    name: 'AchievementUnlock',
    props: {
        achievement: {
            type: Object,
            required: true
        },
        show: {
            type: Boolean,
            default: false
        }
    }
};
</script>

<style scoped>
.achievement-unlock {
    position: fixed;
    top: 80px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1003;
    padding: var(--spacing-lg);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-lg), 0 0 30px rgba(255, 215, 0, 0.3);
    border: 2px solid var(--color-success);
    min-width: 300px;
    max-width: 400px;
}

.unlock-content {
    text-align: center;
}

.unlock-icon {
    font-size: 3rem;
    margin-bottom: var(--spacing-sm);
    animation: bounce 0.6s ease-in-out;
}

.unlock-title {
    color: var(--color-success);
    margin: 0 0 var(--spacing-md) 0;
    font-size: 1.25rem;
}

.achievement-badge {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    background: rgba(255, 255, 255, 0.5);
    padding: var(--spacing-md);
    border-radius: var(--radius-lg);
}

.badge-icon {
    font-size: 3rem;
    flex-shrink: 0;
}

.badge-info {
    text-align: left;
    flex: 1;
}

.badge-title {
    font-weight: 600;
    font-size: 1.125rem;
    color: var(--color-text);
    margin: 0 0 0.25rem 0;
}

.badge-desc {
    font-size: 0.875rem;
    color: var(--color-gray-dark);
    margin: 0;
}

/* Animations */
.slide-up-enter-active {
    animation: slideUp 0.5s ease-out;
}

.slide-up-leave-active {
    animation: slideUp 0.3s ease-in reverse;
}

@keyframes slideUp {
    from {
        transform: translate(-50%, -100px);
        opacity: 0;
    }

    to {
        transform: translate(-50%, 0);
        opacity: 1;
    }
}

@keyframes bounce {

    0%,
    100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-20px);
    }
}
</style>
