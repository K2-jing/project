<template>
  <div>
    <div class="chart-container">
      <h3 class="chart-title">会话深度分析</h3>
      <div class="chart-wrapper">
        <canvas id="sessionDepthChart"></canvas>
      </div>
    </div>

    <div class="chart-container">
      <h3 class="chart-title">会话时长分布</h3>
      <div class="chart-wrapper">
        <canvas id="sessionDurationChart"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
import Chart from 'chart.js/auto';

export default {
  name: 'SessionAnalysis',
  data() {
    return {
      charts: {},
      sessionDepthData: {
        labels: ['1-2轮对话', '3-5轮对话', '6-10轮对话', '10轮以上'],
        datasets: [{
          label: '用户占比',
          data: [40, 35, 15, 10],
          backgroundColor: [
            'rgba(26, 107, 196, 0.7)',
            'rgba(52, 161, 235, 0.7)',
            'rgba(108, 99, 255, 0.7)',
            'rgba(255, 152, 0, 0.7)'
          ],
          borderColor: [
            'rgb(26, 107, 196)',
            'rgb(52, 161, 235)',
            'rgb(108, 99, 255)',
            'rgb(255, 152, 0)'
          ],
          borderWidth: 1
        }]
      },
    };
  },
  methods: {
    initCharts() {
      // 会话深度分析图表 - 条形图
      const sessionDepthCtx = document.getElementById('sessionDepthChart');
      if (sessionDepthCtx) {
        this.charts.sessionDepth = new Chart(sessionDepthCtx, {
          type: 'bar',
          data: this.sessionDepthData,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: { beginAtZero: true, max: 100, ticks: { callback: function(value) { return value + '%' } } }
            },
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: function(context) { return context.dataset.label + ': ' + context.raw + '%'; } } }
            }
          }
        });
      }

      // 会话时长分布图表 - 折线图
      const sessionDurationCtx = document.getElementById('sessionDurationChart');
      if (sessionDurationCtx) {
        this.charts.sessionDuration = new Chart(sessionDurationCtx, {
          type: 'line',
          data: {
            labels: ['<5分钟', '5-10分钟', '10-15分钟', '15-20分钟', '>20分钟'],
            datasets: [{
              label: '用户数量',
              data: [120, 180, 240, 160, 80],
              borderColor: '#ff9800',
              backgroundColor: 'rgba(255, 152, 0, 0.1)',
              tension: 0.3,
              fill: true
            }]
          },
          options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.05)' } }, x: { grid: { display: false } } } }
        });
      }
    }
  },
  mounted() {
    this.initCharts();
  },
  beforeUnmount() {
    Object.values(this.charts).forEach(chart => chart.destroy());
  }
}
</script>

<style scoped>
/* 可以在这里添加组件特有的样式 */
.chart-container {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}
.chart-title {
  margin-bottom: 20px;
  color: #333;
}
.chart-wrapper {
  width: 100%;
  height: 400px;
}
</style>