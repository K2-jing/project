<template>
  <div>
    <div class="chart-container">
      <h3 class="chart-title">
        咨询热点分析
        <div class="chart-header-controls">
          <div class="chart-filters">
            <label for="hotspotMonth">选择月份:</label>
            <select id="hotspotMonth" v-model="selectedHotspotMonth" @change="updateHotspotChart">
              <option v-for="month in allMonths" :value="month.value" :key="month.value">{{ month.label }}</option>
            </select>
            <button class="chart-refresh-btn" @click="refreshHotspotChart" :disabled="isLoadingHotspot">
              {{ isLoadingHotspot ? '加载中...' : '刷新' }}
            </button>
          </div>
        </div>
      </h3>
      <div class="chart-wrapper">
        <div v-if="isLoadingHotspot" class="chart-loading">图表加载中...</div>
        <div v-else-if="chartErrorHotspot" class="chart-error">图表加载失败，请刷新重试</div>
        <canvas v-else id="consultationChart"></canvas>
      </div>
    </div>

    <div class="chart-container">
      <h3 class="chart-title">
        咨询热点趋势
        <div class="chart-header-controls">
          <div class="chart-filters">
            <label for="trendStartMonth">开始月份:</label>
            <select id="trendStartMonth" v-model="selectedTrendStartMonth">
              <option v-for="month in allMonths" :value="month.value" :key="month.value">{{ month.label }}</option>
            </select>
            <label for="trendEndMonth">结束月份:</label>
            <select id="trendEndMonth" v-model="selectedTrendEndMonth">
              <option v-for="month in allMonths" :value="month.value" :key="month.value">{{ month.label }}</option>
            </select>
            <button class="chart-refresh-btn" @click="refreshTrendChart" :disabled="isLoadingTrend">
              {{ isLoadingTrend ? '加载中...' : '刷新' }}
            </button>
          </div>
        </div>
      </h3>
      <div class="chart-wrapper">
        <div v-if="isLoadingTrend" class="chart-loading">图表加载中...</div>
        <div v-else-if="chartErrorTrend" class="chart-error">图表加载失败，请刷新重试</div>
        <canvas v-else id="hotspotTrendChart"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
import Chart from 'chart.js/auto';

export default {
  name: 'HotspotAnalysis',
  data() {
    return {
      charts: {
        consultation: null,
        hotspotTrend: null
      },
      allMonths: [
        { label: '1月', value: 0 },
        { label: '2月', value: 1 },
        { label: '3月', value: 2 },
        { label: '4月', value: 3 },
        { label: '5月', value: 4 },
        { label: '6月', value: 5 },
        { label: '7月', value: 6 },
        { label: '8月', value: 7 },
        { label: '9月', value: 8 },
        { label: '10月', value: 9 },
        { label: '11月', value: 10 },
        { label: '12月', value: 11 }
      ],
      selectedHotspotMonth: 6,
      selectedTrendStartMonth: 0,
      selectedTrendEndMonth: 6,
      isLoadingHotspot: false,
      isLoadingTrend: false,
      chartErrorHotspot: false,
      chartErrorTrend: false,
      // 固定的初始数据
      initialHotspotData: {
        // 1-10月有固定数据
        0: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [280, 240, 200, 150, 130] },
        1: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [300, 260, 220, 160, 140] },
        2: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [320, 280, 240, 180, 120] },
        3: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [340, 300, 260, 190, 110] },
        4: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [360, 320, 280, 200, 100] },
        5: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [380, 340, 300, 210, 90] },
        6: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [400, 360, 320, 220, 80] },
        7: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [420, 380, 340, 240, 70] },
        8: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [440, 400, 360, 260, 60] },
        9: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [460, 420, 380, 280, 50] },
        // 11-12月没数据
        10: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [0, 0, 0, 0, 0] },
        11: { labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'], data: [0, 0, 0, 0, 0] }
      },
      // 当前使用的数据
      hotspotData: {}
    };
  },
  computed: {
    filteredHotspotTrendData() {
      const start = this.selectedTrendStartMonth;
      const end = this.selectedTrendEndMonth;

      if (start > end) {
        return {
          labels: [],
          datasets: []
        };
      }

      const selectedMonths = this.allMonths.slice(start, end + 1);

      return {
        labels: selectedMonths.map(m => m.label),
        datasets: [
          {
            label: '面部提升',
            data: this.getTrendDataForCategory('面部提升', selectedMonths),
            borderColor: '#1a6bc4',
            backgroundColor: 'rgba(26, 107, 196, 0.1)',
            tension: 0.3,
            fill: true,
            borderDash: this.getBorderDash('面部提升', selectedMonths)
          },
          {
            label: '皮肤年轻化',
            data: this.getTrendDataForCategory('皮肤年轻化', selectedMonths),
            borderColor: '#34a1eb',
            backgroundColor: 'rgba(52, 161, 235, 0.1)',
            tension: 0.3,
            fill: true,
            borderDash: this.getBorderDash('皮肤年轻化', selectedMonths)
          },
          {
            label: '祛斑美白',
            data: this.getTrendDataForCategory('祛斑美白', selectedMonths),
            borderColor: '#6c63ff',
            backgroundColor: 'rgba(108, 99, 255, 0.1)',
            tension: 0.3,
            fill: true,
            borderDash: this.getBorderDash('祛斑美白', selectedMonths)
          },
          {
            label: '痤疮治疗',
            data: this.getTrendDataForCategory('痤疮治疗', selectedMonths),
            borderColor: '#ff9800',
            backgroundColor: 'rgba(255, 152, 0, 0.1)',
            tension: 0.3,
            fill: true,
            borderDash: this.getBorderDash('痤疮治疗', selectedMonths)
          },
          {
            label: '其他',
            data: this.getTrendDataForCategory('其他', selectedMonths),
            borderColor: '#4caf50',
            backgroundColor: 'rgba(76, 175, 80, 0.1)',
            tension: 0.3,
            fill: true,
            borderDash: this.getBorderDash('其他', selectedMonths)
          }
        ]
      };
    }
  },
  watch: {
    selectedTrendStartMonth() {
      this.validateAndUpdateTrend();
    },
    selectedTrendEndMonth() {
      this.validateAndUpdateTrend();
    }
  },
  methods: {
    // 获取趋势数据
    getTrendDataForCategory(category, selectedMonths) {
      const categoryIndexMap = {
        '面部提升': 0,
        '皮肤年轻化': 1,
        '祛斑美白': 2,
        '痤疮治疗': 3,
        '其他': 4
      };

      const index = categoryIndexMap[category];
      return selectedMonths.map(month => {
        const monthData = this.hotspotData[month.value];
        if (monthData && monthData.data && monthData.data[index] !== undefined) {
          return monthData.data[index];
        }
        return 0;
      });
    },

    // 为数据为0的线段添加虚线样式
    getBorderDash(category, selectedMonths) {
      const data = this.getTrendDataForCategory(category, selectedMonths);
      const allZero = data.every(value => value === 0);
      return allZero ? [5, 5] : [];
    },

    // 安全的图表销毁方法
    safeDestroyChart(chartKey) {
      if (this.charts[chartKey]) {
        try {
          this.charts[chartKey].destroy();
        } catch (error) {
          console.warn(`销毁图表 ${chartKey} 时警告:`, error.message);
        } finally {
          this.charts[chartKey] = null;
        }
      }
    },

    // 模拟从API获取数据 - 现在返回固定数据
    async fetchChartData() {
      return new Promise(resolve => {
        setTimeout(() => {
          // 直接返回初始数据，不生成新数据
          resolve({
            hotspotData: { ...this.initialHotspotData }
          });
        }, 500);
      });
    },

    // 刷新咨询热点图表
    async refreshHotspotChart() {
      if (this.isLoadingHotspot) return;

      this.isLoadingHotspot = true;
      this.chartErrorHotspot = false;

      try {
        // 重新获取数据（但数据是固定的）
        const newData = await this.fetchChartData();
        this.hotspotData = newData.hotspotData;
        // 重新创建图表
        this.updateHotspotChart();
      } catch (error) {
        console.error('刷新咨询热点图表失败:', error);
        this.chartErrorHotspot = true;
      } finally {
        this.isLoadingHotspot = false;
      }
    },

    // 刷新趋势图表
    async refreshTrendChart() {
      if (this.isLoadingTrend) return;

      this.isLoadingTrend = true;
      this.chartErrorTrend = false;

      try {
        // 重新获取数据（但数据是固定的）
        const newData = await this.fetchChartData();
        this.hotspotData = newData.hotspotData;
        // 重新创建图表
        this.updateHotspotTrendChart();
      } catch (error) {
        console.error('刷新趋势图表失败:', error);
        this.chartErrorTrend = true;
      } finally {
        this.isLoadingTrend = false;
      }
    },

    validateAndUpdateTrend() {
      if (this.selectedTrendStartMonth > this.selectedTrendEndMonth) {
        this.selectedTrendStartMonth = this.selectedTrendEndMonth;
      }
      this.updateHotspotTrendChart();
    },

    initCharts() {
      // 初始化时使用固定数据
      this.hotspotData = { ...this.initialHotspotData };
      this.updateHotspotChart();
      this.updateHotspotTrendChart();
    },

    updateHotspotChart() {
      // 先安全销毁现有图表
      this.safeDestroyChart('consultation');

      // 使用 setTimeout 确保 DOM 更新完成
      setTimeout(() => {
        const consultationCtx = document.getElementById('consultationChart');

        if (!consultationCtx) {
          console.error('未找到 consultationChart canvas 元素');
          return;
        }

        try {
          const monthData = this.hotspotData[this.selectedHotspotMonth] || {
            labels: ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'],
            data: [0, 0, 0, 0, 0]
          };

          if (!monthData.labels || !monthData.data) {
            console.warn('月份数据格式不正确，使用默认数据:', this.selectedHotspotMonth);
            monthData.labels = ['面部提升', '皮肤年轻化', '祛斑美白', '痤疮治疗', '其他'];
            monthData.data = [0, 0, 0, 0, 0];
          }

          if (monthData.labels.length !== monthData.data.length) {
            console.warn('标签和数据长度不匹配，调整数据:', monthData);
            const minLength = Math.min(monthData.labels.length, monthData.data.length);
            monthData.labels = monthData.labels.slice(0, minLength);
            monthData.data = monthData.data.slice(0, minLength);
          }

          this.charts.consultation = new Chart(consultationCtx, {
            type: 'pie',
            data: {
              labels: monthData.labels,
              datasets: [{
                data: monthData.data,
                backgroundColor: [
                  '#1a6bc4',
                  '#34a1eb',
                  '#6c63ff',
                  '#ff9800',
                  '#4caf50'
                ],
                borderWidth: 1
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'right'
                },
                tooltip: {
                  callbacks: {
                    label: (context) => {
                      const label = context.label || '';
                      const value = context.raw || 0;
                      const total = context.dataset.data.reduce((a, b) => a + b, 0);
                      if (total === 0) return `${label}: 暂无数据`;
                      const percentage = Math.round((value / total) * 100);
                      return `${label}: ${value} (${percentage}%)`;
                    }
                  }
                }
              }
            }
          });
          this.chartErrorHotspot = false;
        } catch (error) {
          console.error('创建咨询热点图表时出错:', error);
          this.chartErrorHotspot = true;
        }
      }, 50);
    },

    updateHotspotTrendChart() {
      // 先安全销毁现有图表
      this.safeDestroyChart('hotspotTrend');

      setTimeout(() => {
        const hotspotTrendCtx = document.getElementById('hotspotTrendChart');

        if (!hotspotTrendCtx) {
          console.error('未找到 hotspotTrendChart canvas 元素');
          return;
        }

        try {
          this.charts.hotspotTrend = new Chart(hotspotTrendCtx, {
            type: 'line',
            data: this.filteredHotspotTrendData,
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                  grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                  },
                  ticks: {
                    callback: function(value) {
                      return value === 0 ? '暂无数据' : value;
                    }
                  }
                },
                x: {
                  grid: {
                    display: false
                  }
                }
              },
              plugins: {
                legend: {
                  position: 'top'
                },
                tooltip: {
                  callbacks: {
                    label: function(context) {
                      const value = context.raw;
                      return `${context.dataset.label}: ${value === 0 ? '暂无数据' : value}`;
                    }
                  }
                }
              }
            }
          });
          this.chartErrorTrend = false;
        } catch (error) {
          console.error('创建趋势图表时出错:', error);
          this.chartErrorTrend = true;
        }
      }, 50);
    },

    // 组件卸载时清理
    destroyAllCharts() {
      Object.keys(this.charts).forEach(key => {
        this.safeDestroyChart(key);
      });
    }
  },
  mounted() {
    this.initCharts();
  },
  beforeUnmount() {
    this.destroyAllCharts();
  }
};
</script>

<style scoped>
.chart-container {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.chart-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #333;
}

.chart-header-controls {
  display: flex;
  align-items: center;
}

.chart-filters {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chart-filters label {
  font-weight: 500;
  white-space: nowrap;
  margin: 0;
}

.chart-filters select {
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-right: 0;
}

.chart-refresh-btn {
  padding: 6px 12px;
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #333;
  transition: all 0.2s ease;
}

.chart-refresh-btn:hover:not(:disabled) {
  background-color: #e9ecef;
  border-color: #adb5bd;
}

.chart-refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.chart-wrapper {
  width: 100%;
  height: 400px;
  position: relative;
}

.chart-loading,
.chart-error {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
  font-size: 14px;
}

.chart-error {
  color: #f56c6c;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chart-header-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .chart-filters {
    flex-wrap: wrap;
    gap: 8px;
  }

  .chart-filters label {
    font-size: 12px;
  }

  .chart-refresh-btn {
    font-size: 12px;
    padding: 4px 8px;
  }
}
</style>