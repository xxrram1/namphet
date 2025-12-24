<template>
  <nav class="bottom-tabs">
    <router-link to="/garden" class="tab" active-class="active">
      <span class="tab-icon">🌱</span>
      <span class="tab-label">สวน</span>
    </router-link>
    <router-link to="/market" class="tab" active-class="active">
      <span class="tab-icon">📊</span>
      <span class="tab-label">Stock</span>
    </router-link>
    <router-link to="/profile" class="tab" active-class="active">
      <span class="tab-icon">⚙️</span>
      <span class="tab-label">ตั้งค่า</span>
    </router-link>
  </nav>
</template>

<script>
export default {
  name: 'BottomTabs'
};
</script>

<style scoped>
.bottom-tabs {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  z-index: 1000;
  padding: 0;
  margin: 0;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.1);
}

.tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  text-decoration: none;
  color: var(--color-gray-dark);
  transition: all var(--transition-fast);
  cursor: pointer;
  position: relative;
}

.tab:hover {
  background: rgba(255, 182, 193, 0.05);
}

.tab.active {
  color: var(--color-primary);
  background: rgba(255, 182, 193, 0.1);
}

.tab.active::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--color-primary), var(--color-primary-dark));
  border-radius: 0 0 3px 3px;
}

.tab-icon {
  font-size: 1.5rem;
  transition: transform var(--transition-fast);
}

.tab.active .tab-icon {
  transform: scale(1.1);
}

.tab-label {
  font-size: 0.75rem;
  font-weight: 500;
  font-family: var(--font-primary);
}

/* Mobile adjustments */
@media (max-width: 640px) {
  .bottom-tabs {
    height: 65px;
  }

  .tab-icon {
    font-size: 1.4rem;
  }
}

/* Add padding to body to prevent content hiding behind tabs */
:global(body) {
  padding-bottom: 70px;
}
</style>
