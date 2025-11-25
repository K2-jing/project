<template>
  <div>
    <h3 style="margin: 0 0 15px 0; color: var(--dark-color);">用户画像构建</h3>
    <div class="user-profile-grid">
      <div class="profile-card">
        <h4>年龄分布</h4>
        <div class="profile-item"><span class="profile-label">18-25岁</span><span class="profile-value">35%</span></div>
        <div class="profile-item"><span class="profile-label">26-35岁</span><span class="profile-value">45%</span></div>
        <div class="profile-item"><span class="profile-label">36-45岁</span><span class="profile-value">15%</span></div>
        <div class="profile-item"><span class="profile-label">45岁以上</span><span class="profile-value">5%</span></div>
      </div>
      <div class="profile-card">
        <h4>关注项目TOP5</h4>
        <div class="profile-item"><span class="profile-label">皮肤年轻化</span><span class="profile-value">68%</span></div>
        <div class="profile-item"><span class="profile-label">玻尿酸填充</span><span class="profile-value">55%</span></div>
        <div class="profile-item"><span class="profile-label">肉毒素注射</span><span class="profile-value">42%</span></div>
        <div class="profile-item"><span class="profile-label">光子嫩肤</span><span class="profile-value">38%</span></div>
        <div class="profile-item"><span class="profile-label">双眼皮手术</span><span class="profile-value">25%</span></div>
      </div>
      <div class="profile-card">
        <h4>用户来源</h4>
        <div class="profile-item"><span class="profile-label">社交媒体</span><span class="profile-value">45%</span></div>
        <div class="profile-item"><span class="profile-label">搜索引擎</span><span class="profile-value">30%</span></div>
        <div class="profile-item"><span class="profile-label">口碑推荐</span><span class="profile-value">15%</span></div>
        <div class="profile-item"><span class="profile-label">线下广告</span><span class="profile-value">10%</span></div>
      </div>
    </div>

    <div class="chart-container">
      <h3 class="chart-title">用户地域分布</h3>
      <div class="chart-wrapper">
        <canvas id="userRegionChart"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
import Chart from 'chart.js/auto';

export default {
  name: 'UserProfile',
  data() {
    return {
      charts: {},
    };
  },
  methods: {
    initCharts() {
      // 用户地域分布图表 - 条形图
      const userRegionCtx = document.getElementById('userRegionChart');
      if (userRegionCtx) {
        this.charts.userRegion = new Chart(userRegionCtx, {
          type: 'bar',
          data: {
            labels: ['北京', '上海', '广州', '深圳', '杭州', '成都', '其他'],
            datasets: [{
              label: '用户数量',
              data: [320, 280, 240, 220, 180, 160, 350],
              backgroundColor: [ 'rgba(26, 107, 196, 0.7)', 'rgba(52, 161, 235, 0.7)', 'rgba(108, 99, 255, 0.7)', 'rgba(255, 152, 0, 0.7)', 'rgba(76, 175, 80, 0.7)', 'rgba(156, 39, 176, 0.7)', 'rgba(121, 85, 72, 0.7)' ],
              borderColor: [ 'rgb(26, 107, 196)', 'rgb(52, 161, 235)', 'rgb(108, 99, 255)', 'rgb(255, 152, 0)', 'rgb(76, 175, 80)', 'rgb(156, 39, 176)', 'rgb(121, 85, 72)' ],
              borderWidth: 1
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
.user-profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}
.profile-card {
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}
.profile-card h4 {
  margin-top: 0;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}
.profile-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}
.profile-label {
  font-weight: 500;
}
.profile-value {
  color: #1a6bc4;
}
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