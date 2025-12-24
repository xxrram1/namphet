<template>
  <div class="market-view bg-day">
    <!-- Hero Header -->
    <div class="market-hero">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">📊 Love Stock Market</h1>
          <p class="hero-subtitle">ติดตามความรักของเราแบบตลาดหุ้น</p>
        </div>
      </div>
    </div>

    <!-- Love Index Section -->
    <div class="container market-content">
      <div class="love-index-card glass-strong">
        <div class="index-header">
          <h2 class="index-title">Love Index</h2>
          <span class="index-subtitle">คะแนนรักรวม</span>
        </div>
        <div class="index-body">
          <div class="index-value">
            <span class="value-number" v-if="!marketStore.loading">{{ formattedIndex }}</span>
            <span v-else class="loading-text">โหลด...</span>
            <span class="value-label">คะแนน</span>
          </div>
          <div v-if="!marketStore.loading" class="index-change"
            :class="marketStore.isPositive ? 'positive' : 'negative'">
            <span class="change-icon">{{ marketStore.isPositive ? '▲' : '▼' }}</span>
            <span class="change-value">{{ Math.abs(marketStore.changePercent).toFixed(1) }}%</span>
          </div>
        </div>
      </div>

      <!-- 7-Day Chart -->
      <div class="chart-section glass">
        <div class="section-header">
          <h3 class="section-title">แนวโน้ม 7 วัน</h3>
        </div>
        <div class="chart-container">
          <Line v-if="!marketStore.loading && marketStore.chartData.length > 0" :data="chartData"
            :options="chartOptions" />
          <div v-else-if="marketStore.loading" class="chart-loading">กำลังโหลดกราฟ...</div>
          <div v-else class="chart-empty">
            <p>ยังไม่มีข้อมูล</p>
            <small>เริ่มบันทึกกิจกรรมเพื่อดูกราฟ</small>
          </div>
        </div>
      </div>

      <!-- Top Gainers -->
      <div class="top-gainers-section">
        <div class="section-header">
          <h3 class="section-title">🏆 Top Gainers</h3>
          <p class="section-desc">กิจกรรมที่ทำมากที่สุด</p>
        </div>
        <div v-if="!marketStore.loading && marketStore.topGainers.length > 0" class="gainers-grid">
          <div v-for="gainer in marketStore.topGainers" :key="gainer.ticker" class="gainer-card glass">
            <div class="gainer-icon">{{ gainer.icon }}</div>
            <div class="gainer-info">
              <div class="gainer-name">{{ gainer.title }}</div>
              <div class="gainer-stats">
                <span class="stat-item">{{ gainer.count }} ครั้ง</span>
                <span class="stat-divider">•</span>
                <span class="stat-item">{{ gainer.total_points }} pts</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else-if="!marketStore.loading && marketStore.topGainers.length === 0" class="empty-state">
          <p>ยังไม่มีกิจกรรม</p>
        </div>
        <div v-else class="empty-state">
          <p>กำลังโหลดกิจกรรม...</p>
        </div>
      </div>
    </div>

    <!-- Log Trade Button -->
    <div class="action-section">
      <button class="btn btn-primary btn-large btn-trade" @click="showTradeModal = true">
        <span class="btn-icon">💰</span>
        <span>Log New Trade</span>
      </button>
    </div>

    <!-- Trade Modal -->
    <transition name="modal">
      <div v-if="showTradeModal" class="modal-overlay" @click="showTradeModal = false">
        <div class="modal-content glass-strong" @click.stop>
          <h3 class="modal-title">บันทึกกิจกรรม 💕</h3>

          <div class="input-group">
            <label class="input-label">เลือกกิจกรรม</label>
            <select v-model="selectedStock" class="input-select">
              <option :value="null">-- เลือกกิจกรรม --</option>
              <option v-for="stock in marketStore.stocks" :key="stock.id" :value="stock.id">
                {{ stock.icon }} {{ stock.title }} (+{{ stock.value }} คะแนน)
              </option>
            </select>
          </div>

          <div class="input-group">
            <label class="input-label">หมายเหตุ (ถ้ามี)</label>
            <input v-model="tradeNote" type="text" class="input-field" placeholder="เช่น กอดก่อนนอน" />
          </div>

          <div v-if="tradeError" class="error-message">{{ tradeError }}</div>
          <div v-if="tradeSuccess" class="success-message">{{ tradeSuccess }}</div>

          <div class="modal-buttons">
            <button class="btn btn-primary" @click="submitTrade" :disabled="!selectedStock || trading">
              {{ trading ? 'กำลังบันทึก...' : 'บันทึก' }}
            </button>
            <button class="btn" style="background: #E1E1E3" @click="closeTradeModal">
              ยกเลิก
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useMarketStore } from '../stores/market';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default {
  name: 'MarketView',
  components: {
    Line
  },
  setup() {
    const marketStore = useMarketStore();

    const showTradeModal = ref(false);
    const selectedStock = ref(null);
    const tradeNote = ref('');
    const trading = ref(false);
    const tradeError = ref('');
    const tradeSuccess = ref('');

    const formattedIndex = computed(() => {
      return marketStore.currentIndex.toLocaleString();
    });

    // Chart data
    const chartData = computed(() => ({
      labels: marketStore.chartData.map(d => {
        const date = new Date(d.date);
        return date.toLocaleDateString('th-TH', { month: 'short', day: 'numeric' });
      }),
      datasets: [
        {
          label: 'Love Points',
          data: marketStore.chartData.map(d => d.points),
          borderColor: '#FFB6C1',
          backgroundColor: (context) => {
            const ctx = context.chart.ctx;
            const gradient = ctx.createLinearGradient(0, 0, 0, 300);
            gradient.addColorStop(0, 'rgba(255, 182, 193, 0.3)');
            gradient.addColorStop(1, 'rgba(255, 182, 193, 0)');
            return gradient;
          },
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#FFB6C1',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }
      ]
    }));

    // Chart options
    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          titleColor: '#4A4A4A',
          bodyColor: '#4A4A4A',
          borderColor: '#FFB6C1',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            label: (context) => `${context.parsed.y} คะแนน`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
            drawBorder: false
          },
          ticks: {
            color: '#6B6B6B',
            font: {
              size: 11
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: '#6B6B6B',
            font: {
              size: 11
            }
          }
        }
      }
    };

    const submitTrade = async () => {
      tradeError.value = '';
      tradeSuccess.value = '';
      trading.value = true;

      const result = await marketStore.logTrade(selectedStock.value, tradeNote.value);

      if (result.success) {
        tradeSuccess.value = result.message;
        setTimeout(() => {
          closeTradeModal();
        }, 1500);
      } else {
        tradeError.value = result.message;
      }

      trading.value = false;
    };

    const closeTradeModal = () => {
      showTradeModal.value = false;
      selectedStock.value = null;
      tradeNote.value = '';
      tradeError.value = '';
      tradeSuccess.value = '';
    };

    onMounted(async () => {
      await marketStore.fetchStocks();
      await marketStore.fetchMarketSummary();
    });

    return {
      marketStore,
      formattedIndex,
      chartData,
      chartOptions,
      showTradeModal,
      selectedStock,
      tradeNote,
      trading,
      tradeError,
      tradeSuccess,
      submitTrade,
      closeTradeModal
    };
  }
};
</script>

<style scoped>
/* Market Hero */
.market-hero {
  background: linear-gradient(135deg, rgba(255, 182, 193, 0.3), rgba(180, 231, 206, 0.3));
  padding: var(--spacing-2xl) 0 var(--spacing-xl);
  text-align: center;
}

.hero-content {
  max-width: 600px;
  margin: 0 auto;
}

.hero-title {
  font-size: 2rem;
  margin: 0 0 var(--spacing-sm) 0;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 1rem;
  color: var(--color-text);
  margin: 0;
}

/* Love Index Card */
.love-index-card {
  padding: var(--spacing-2xl);
  border-radius: var(--radius-2xl);
  margin-bottom: var(--spacing-xl);
  text-align: center;
}

.index-header {
  margin-bottom: var(--spacing-lg);
}

.index-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 var(--spacing-xs) 0;
  color: var(--color-text);
}

.index-subtitle {
  font-size: 0.875rem;
  color: var(--color-text);
}

.index-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-lg);
}

.index-value {
  display: flex;
  align-items: baseline;
  gap: var(--spacing-sm);
}

.value-number {
  font-size: 4rem;
  font-weight: 800;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.value-label {
  font-size: 1.25rem;
  color: var(--color-text);
}

.index-change {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-lg);
  border-radius: var(--radius-full);
  font-size: 1.125rem;
  font-weight: 600;
}

.index-change.positive {
  background: rgba(180, 231, 206, 0.3);
  color: var(--color-success);
}

.index-change.negative {
  background: rgba(255, 183, 183, 0.3);
  color: var(--color-error);
}

.change-icon {
  font-size: 1.25rem;
}

/* Chart Section */
.chart-section {
  padding: var(--spacing-xl);
  border-radius: var(--radius-xl);
  margin-bottom: var(--spacing-xl);
}

.section-header {
  margin-bottom: var(--spacing-lg);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
  color: var(--color-text);
}

.section-desc {
  font-size: 0.875rem;
  color: var(--color-text-light);
  margin: 0.25rem 0 0 0;
}

.chart-container {
  position: relative;
  height: 300px;
}

.chart-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--color-text-light);
}

/* Top Gainers */
.top-gainers-section {
  margin-bottom: var(--spacing-xl);
}

.gainers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--spacing-md);
}

.gainer-card {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  transition: all 0.3s ease;
}

.gainer-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.gainer-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.gainer-info {
  flex: 1;
  min-width: 0;
}

.gainer-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text);
  display: block;
  margin-bottom: 0.25rem;
}

.gainer-stats {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 0.875rem;
  color: var(--color-text-light);
}

.stat-item {
  color: var(--color-primary);
  font-weight: 500;
}

.stat-divider {
  color: var(--color-gray-medium);
}

/* Action Section */
.action-section {
  text-align: center;
  margin: var(--spacing-2xl) 0;
}

.btn-trade {
  min-width: 250px;
  box-shadow: var(--shadow-lg);
}

/* Market View Container */
.market-view {
  min-height: 100vh;
  padding-bottom: 90px;
  /* Space for bottom tabs */
}

/* Header */
.market-header {
  padding: var(--spacing-xl) 0 var(--spacing-lg);
  text-align: center;
}

.index-title {
  font-size: 1rem;
  color: var(--color-gray-dark);
  margin-bottom: var(--spacing-xs);
}

.index-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: var(--spacing-sm);
}

.value-number {
  font-size: 3rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.value-change {
  font-size: 1.25rem;
  font-weight: 600;
}

.value-change.positive {
  color: var(--color-success);
}

.value-change.negative {
  color: var(--color-error);
}

/* Chart Section */
.chart-section {
  margin-bottom: var(--spacing-lg);
}

.chart-card {
  padding: var(--spacing-lg);
  border-radius: var(--radius-xl);
}

.chart-title {
  margin-bottom: var(--spacing-md);
  color: var(--color-primary);
  font-size: 1.125rem;
}

.chart-container {
  height: 250px;
}

.chart-loading,
.chart-empty {
  height: 250px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-gray-dark);
}

.loading-spinner {
  font-size: 3rem;
  animation: pulse 1.5s ease-in-out infinite;
}

/* Gainers Section */
.gainers-section {
  margin-bottom: var(--spacing-xl);
}

.section-title {
  margin-bottom: var(--spacing-md);
  font-size: 1.25rem;
  color: var(--color-text);
}

.gainers-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.gainer-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border-radius: var(--radius-lg);
}

.gainer-rank {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-primary);
  min-width: 30px;
}

.gainer-icon {
  font-size: 2rem;
}

.gainer-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.gainer-title {
  font-weight: 600;
  font-size: 1rem;
}

.gainer-count {
  font-size: 0.875rem;
  color: var(--color-gray-dark);
}

.gainer-points {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-success);
}

/* Trade Button */
.btn-trade {
  position: fixed;
  bottom: 90px;
  right: var(--spacing-lg);
  padding: var(--spacing-md) var(--spacing-xl);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  z-index: 999;
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.btn-icon {
  font-size: 1.5rem;
}

/* Modal */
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
  z-index: 1001;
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

.input-group {
  margin-bottom: var(--spacing-md);
}

.input-label {
  display: block;
  margin-bottom: var(--spacing-xs);
  font-size: 0.875rem;
  font-weight: 600;
}

.input-select,
.input-field {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 2px solid var(--color-gray-medium);
  border-radius: var(--radius-md);
  font-size: 1rem;
  font-family: var(--font-secondary);
}

.input-select:focus,
.input-field:focus {
  outline: none;
  border-color: var(--color-primary);
}

.error-message,
.success-message {
  padding: var(--spacing-sm);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-md);
  text-align: center;
  font-size: 0.875rem;
}

.error-message {
  background: var(--color-error);
  color: white;
}

.success-message {
  background: var(--color-success);
  color: white;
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

.empty-state {
  text-align: center;
  padding: var(--spacing-xl);
  color: var(--color-gray-dark);
}
</style>
