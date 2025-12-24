<template>
  <div id="app">
    <router-view />
    <BottomTabs v-if="showTabs" />
  </div>
</template>

<script>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from './stores/auth';
import BottomTabs from './components/BottomTabs.vue';

export default {
  name: 'App',
  components: {
    BottomTabs
  },
  setup() {
    const authStore = useAuthStore();
    const route = useRoute();

    // Show tabs only on garden, market, and profile pages
    const showTabs = computed(() => {
      return authStore.isAuthenticated &&
        (route.path === '/garden' || route.path === '/market' || route.path === '/profile');
    });

    onMounted(() => {
      // Load user from localStorage on app init
      authStore.loadUserFromStorage();
    });

    return {
      showTabs
    };
  }
};
</script>

<style>
/* Global styles imported in main.js via style.css */
#app {
  width: 100%;
  min-height: 100vh;
}
</style>
