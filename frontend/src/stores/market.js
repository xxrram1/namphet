// ========================================
// Market Store
// Pinia store for stock market data
// ========================================

import { defineStore } from 'pinia';
import { apiRequest } from '../utils/api';

export const useMarketStore = defineStore('market', {
    state: () => ({
        currentIndex: 0,
        changePercent: 0,
        chartData: [],
        topGainers: [],
        stocks: [],
        transactions: [],
        loading: false
    }),

    getters: {
        isPositive: (state) => state.changePercent >= 0
    },

    actions: {
        /**
         * Fetch all available stocks
         */
        async fetchStocks() {
            try {
                const data = await apiRequest('/stocks');

                if (data.success) {
                    this.stocks = data.stocks;
                    return true;
                }

                return false;
            } catch (error) {
                console.error('Failed to fetch stocks:', error);
                return false;
            }
        },

        /**
         * Log a new trade
         */
        async logTrade(stockId, note) {
            try {
                const data = await apiRequest('/trade', {
                    method: 'POST',
                    body: JSON.stringify({ stock_id: stockId, note })
                });

                if (data.success) {
                    // Update current index
                    this.currentIndex = data.new_total;

                    // Refresh market summary
                    await this.fetchMarketSummary();

                    return {
                        success: true,
                        message: data.message,
                        points: data.points
                    };
                }

                return {
                    success: false,
                    message: data.message || 'บันทึกไม่สำเร็จ'
                };
            } catch (error) {
                console.error('Failed to log trade:', error);
                return {
                    success: false,
                    message: 'เกิดข้อผิดพลาด'
                };
            }
        },

        /**
         * Fetch market summary with chart data
         */
        async fetchMarketSummary() {
            this.loading = true;

            try {
                const data = await apiRequest('/market-summary');

                if (data.success) {
                    this.currentIndex = data.current_index;
                    this.changePercent = data.change_percent;
                    this.chartData = data.chart_data;
                    this.topGainers = data.top_gainers;
                    return true;
                }

                return false;
            } catch (error) {
                console.error('Failed to fetch market summary:', error);
                return false;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Fetch transaction history
         */
        async fetchTransactions() {
            try {
                const data = await apiRequest('/transactions');

                if (data.success) {
                    this.transactions = data.transactions;
                    return true;
                }

                return false;
            } catch (error) {
                console.error('Failed to fetch transactions:', error);
                return false;
            }
        }
    }
});
