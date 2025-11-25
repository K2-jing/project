<template>
  <div>
    <div class="chart-container">
      <h3 class="chart-title">
        运营数据概览
        <div class="chart-filters">
          <label for="timeRange">时间范围:</label>
          <select id="timeRange" v-model="selectedTimeRange" @change="handleTimeRangeChange">
            <option value="day">日数据</option>
            <option value="week">周数据</option>
            <option value="month" selected>月数据</option>
            <option value="quarter">季度数据</option>
            <option value="year">年数据</option>
          </select>

          <!-- 日数据：日历选择器（默认选中当天） -->
          <div v-if="selectedTimeRange === 'day'" class="date-picker-container">
            <label>选择日期:</label>
            <input
                type="date"
                v-model="selectedDayDate"
                @change="updateDashboardCharts"
                :min="minDate"
                :max="maxDate"
            />
          </div>

          <!-- 周数据：下拉选择（默认选中本周） -->
          <div v-if="selectedTimeRange === 'week'" class="week-selector-container">
            <label>选择周:</label>
            <select v-model="selectedWeek" @change="updateDashboardCharts" class="week-select">
              <option v-for="week in weekOptions" :value="week.value" :key="week.value">{{ week.label }}</option>
            </select>
          </div>

          <!-- 月数据：默认选中当前月 -->
          <div v-if="selectedTimeRange === 'month'" class="month-selector-container">
            <label>选择月份:</label>
            <select id="monthSelect" v-model="selectedMonth" @change="handleMonthChange">
              <option v-for="month in months" :value="month.value" :key="month.value">{{ month.label }}</option>
            </select>
            <label>选择年份:</label>
            <select v-model="selectedMonthYear" @change="handleMonthChange">
              <option v-for="year in monthYearOptions" :value="year" :key="year">{{ year }}年</option>
            </select>
          </div>

          <!-- 季度数据：默认选中当前季度 -->
          <div v-if="selectedTimeRange === 'quarter'" class="quarter-selector-container">
            <label>选择季度:</label>
            <select id="quarterSelect" v-model="selectedQuarter" @change="handleQuarterChange">
              <option v-for="quarter in quarters" :value="quarter.value" :key="quarter.value">{{ quarter.label }}</option>
            </select>
            <label>选择年份:</label>
            <select v-model="selectedQuarterYear" @change="handleQuarterChange">
              <option v-for="year in quarterYearOptions" :value="year" :key="year">{{ year }}年</option>
            </select>
          </div>

          <!-- 年数据：默认选中本年 -->
          <div v-if="selectedTimeRange === 'year'" class="year-selector-container">
            <label>选择年份:</label>
            <select id="yearSelect" v-model="selectedYear" @change="updateDashboardCharts">
              <option v-for="year in yearOptions" :value="year" :key="year">{{ year }}年</option>
            </select>
          </div>

          <!-- 刷新按钮 -->
          <button class="refresh-btn" @click="refreshCharts" :disabled="isRefreshing">
            {{ isRefreshing ? '刷新中...' : '刷新' }}
          </button>
        </div>
      </h3>
      <div class="stats-cards">
        <div class="stat-card">
          <i class="icon icon-chat" style="color: var(--primary-color);"></i>
          <div class="stat-value">{{ dashboardStats.consultations }}</div>
          <div class="stat-title">咨询量</div>
        </div>
        <div class="stat-card">
          <i class="icon icon-photo" style="color: var(--secondary-color);"></i>
          <div class="stat-value">{{ dashboardStats.photoAnalysis }}</div>
          <div class="stat-title">照片分析次数</div>
        </div>
        <div class="stat-card">
          <i class="icon icon-user" style="color: var(--accent-color);"></i>
          <div class="stat-value">{{ dashboardStats.activeUsers }}</div>
          <div class="stat-title">活跃用户数</div>
        </div>
        <div class="stat-card">
          <i class="icon icon-chart" style="color: var(--warning-color);"></i>
          <div class="stat-value">{{ dashboardStats.satisfaction }}</div>
          <div class="stat-title">用户满意度</div>
        </div>
      </div>
    </div>

    <!-- 图表容器 - 始终显示 -->
    <div class="chart-container">
      <h3 class="chart-title">
        运营趋势分析
        <span v-if="selectedTimeRange === 'quarter'" class="data-status">
          ({{ getQuarterDataStatus() }})
        </span>
        <span v-if="selectedTimeRange === 'month'" class="data-status">
          ({{ getMonthDataStatus() }})
        </span>
        <span v-if="selectedTimeRange === 'week'" class="data-status">
          ({{ getWeekDataStatus() }})
        </span>
        <span v-if="selectedTimeRange === 'year'" class="data-status">
          ({{ getYearDataStatus() }})
        </span>
      </h3>
      <div class="chart-wrapper">
        <canvas :key="'trend-' + chartKey" ref="trendChart"></canvas>
      </div>
    </div>

    <div class="chart-container">
      <h3 class="chart-title">用户行为分析</h3>
      <div class="chart-wrapper">
        <canvas :key="'behavior-' + chartKey" ref="behaviorChart"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
import Chart from 'chart.js/auto';

export default {
  name: 'DashboardView',
  data() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentQuarter = Math.floor(currentMonth / 3);
    const currentDate = now.toISOString().split('T')[0];
    const currentDayOfWeek = now.getDay() || 7; // 转换为1-7（周一=1，周日=7）
    const currentWeekOfYear = Math.ceil((now - new Date(now.getFullYear(), 0, 1)) / (1000 * 60 * 60 * 24 * 7));

    return {
      isMounted: false,
      charts: {
        trend: null,
        behavior: null
      },
      chartKey: 0,
      isRefreshing: false,

      // 当前时间信息
      currentYear: currentYear,
      currentMonth: currentMonth,
      currentQuarter: currentQuarter,
      currentDate: currentDate,
      currentDayOfWeek: currentDayOfWeek, // 当前是本周的第几天（1-7）
      currentWeekOfYear: currentWeekOfYear,

      minDate: '2022-01-01',
      maxDate: currentDate, // 日数据最大可选当前日期

      // 时间范围选择 - 统一默认选中当前周期
      selectedTimeRange: 'month',
      selectedDayDate: currentDate, // 日：当前日期
      selectedWeek: 0, // 周：本周（对应weekOptions的第一个选项）
      weekOptions: [],

      // 月数据选择 - 默认当前月+本年
      selectedMonth: currentMonth,
      selectedMonthYear: currentYear,
      monthYearOptions: [2022, 2023, 2024, currentYear],

      // 季度数据选择 - 默认当前季度+本年
      selectedQuarter: currentQuarter,
      selectedQuarterYear: currentYear,
      quarterYearOptions: [2022, 2023, 2024, currentYear],

      // 年数据选择 - 默认本年
      selectedYear: currentYear,
      yearOptions: [2022, 2023, 2024, currentYear],

      // 月份选项
      months: [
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

      // 季度选项
      quarters: [
        { label: 'Q1 (1-3月)', value: 0 },
        { label: 'Q2 (4-6月)', value: 1 },
        { label: 'Q3 (7-9月)', value: 2 },
        { label: 'Q4 (10-12月)', value: 3 }
      ],

      // 统计数据
      dashboardStats: {
        consultations: '0',
        photoAnalysis: '0',
        activeUsers: '0',
        satisfaction: '0%'
      },

      // 运营数据 - 所有周期默认当前，未到时段显示0
      dashboardData: {
        day: {
          labels: ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'],
          consultations: [],
          photoAnalysis: [],
          activeUsers: [],
          satisfaction: '97.8%'
        },
        week: {
          week0: { // 本周
            labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            consultations: [180, 210, 235, 220, 200, 0, 0],
            photoAnalysis: [75, 88, 95, 90, 85, 0, 0],
            activeUsers: [145, 170, 185, 175, 165, 0, 0],
            satisfaction: '97.5%'
          },
          week1: { // 上周
            labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            consultations: [165, 190, 210, 200, 180, 230, 195],
            photoAnalysis: [68, 80, 85, 82, 75, 98, 88],
            activeUsers: [130, 155, 168, 158, 145, 185, 160],
            satisfaction: '97.2%'
          },
          week2: { // 二周前
            labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            consultations: [150, 175, 190, 185, 170, 210, 180],
            photoAnalysis: [60, 72, 80, 78, 70, 90, 82],
            activeUsers: [120, 145, 160, 150, 135, 175, 150],
            satisfaction: '96.8%'
          },
          week3: { // 三周前
            labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            consultations: [140, 165, 180, 175, 160, 200, 170],
            photoAnalysis: [55, 68, 75, 72, 65, 85, 78],
            activeUsers: [115, 140, 155, 145, 130, 170, 145],
            satisfaction: '96.5%'
          }
        },
        month: {
          labels: [],
          consultations: [],
          photoAnalysis: [],
          activeUsers: [],
          satisfaction: '97.3%'
        },
        quarter: {
          labels: [],
          consultations: [],
          photoAnalysis: [],
          activeUsers: [],
          satisfaction: '97.0%'
        },
        year: {
          '2022': {
            labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
            consultations: [1050, 1120, 1080, 1150, 1200, 1250, 1100, 1180, 1220, 1300, 1280, 1350],
            photoAnalysis: [420, 450, 430, 460, 480, 500, 470, 490, 510, 540, 530, 560],
            activeUsers: [820, 880, 850, 920, 950, 980, 900, 940, 960, 1020, 1000, 1050],
            satisfaction: '96.5%'
          },
          '2023': {
            labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
            consultations: [1200, 1280, 1240, 1320, 1350, 1400, 1300, 1380, 1420, 1480, 1460, 1520],
            photoAnalysis: [480, 520, 500, 540, 560, 580, 550, 570, 590, 620, 610, 640],
            activeUsers: [950, 1020, 980, 1050, 1080, 1120, 1040, 1100, 1140, 1180, 1160, 1200],
            satisfaction: '96.8%'
          },
          '2024': {
            labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
            consultations: [1350, 1420, 1380, 1480, 1500, 1550, 1450, 1520, 1580, 1620, 1600, 1650],
            photoAnalysis: [550, 580, 560, 600, 620, 640, 610, 630, 650, 680, 670, 700],
            activeUsers: [1080, 1150, 1120, 1200, 1220, 1250, 1180, 1240, 1280, 1320, 1300, 1350],
            satisfaction: '97.0%'
          },
          '2025': { // 本年
            labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
            consultations: [1500, 1580, 1550, 1620, 1650, 1680, 1600, 1660, 1700, 1750, 1720, 0],
            photoAnalysis: [620, 650, 630, 660, 680, 700, 670, 690, 710, 740, 730, 0],
            activeUsers: [1220, 1300, 1280, 1350, 1380, 1400, 1320, 1380, 1420, 1460, 1440, 0],
            satisfaction: '97.5%'
          }
        }
      }
    };
  },
  computed: {
    currentDashboardData() {
      let weekKey;

      switch (this.selectedTimeRange) {
        case 'day':
          this.generateDayData();
          return this.dashboardData.day;
        case 'week':
          weekKey = `week${this.selectedWeek}`;
          this.updateWeekDataForSelection(weekKey);
          return this.dashboardData.week[weekKey] || this.dashboardData.week.week0;
        case 'month':
          this.updateMonthDataForSelection();
          return this.dashboardData.month;
        case 'quarter':
          this.updateQuarterDataForSelection();
          return this.dashboardData.quarter;
        case 'year':
          this.updateYearDataForSelection();
          return this.dashboardData.year[this.selectedYear] || this.dashboardData.year[this.currentYear];
        default:
          this.updateMonthDataForSelection();
          return this.dashboardData.month;
      }
    }
  },
  mounted() {
    this.isMounted = true;
    this.generateWeekOptions();
    // 初始化所有周期数据
    this.generateDayData();
    this.updateMonthDataForSelection();
    this.updateQuarterDataForSelection();
    this.updateYearDataForSelection();
    this.$nextTick(() => {
      this.initCharts();
    });
  },
  methods: {
    initCharts() {
      if (!this.isMounted) return;
      this.updateDashboardCharts();
    },

    // 刷新图表方法
    async refreshCharts() {
      if (this.isRefreshing) return;

      this.isRefreshing = true;

      try {
        // 重新生成对应周期数据
        if (this.selectedTimeRange === 'day') {
          this.generateDayData();
        } else if (this.selectedTimeRange === 'week') {
          const weekKey = `week${this.selectedWeek}`;
          this.updateWeekDataForSelection(weekKey);
        } else if (this.selectedTimeRange === 'month') {
          this.updateMonthDataForSelection();
        } else if (this.selectedTimeRange === 'quarter') {
          this.updateQuarterDataForSelection();
        } else if (this.selectedTimeRange === 'year') {
          this.updateYearDataForSelection();
        }

        this.updateDashboardCharts();
        console.log('图表已刷新');
      } catch (error) {
        console.error('刷新图表失败:', error);
      } finally {
        this.isRefreshing = false;
      }
    },

    handleTimeRangeChange() {
      // 切换时间范围时默认选中当前周期
      switch (this.selectedTimeRange) {
        case 'day':
          this.selectedDayDate = this.currentDate;
          this.generateDayData();
          break;
        case 'week':
          this.selectedWeek = 0; // 默认为本周
          break;
        case 'month':
          this.selectedMonth = this.currentMonth;
          this.selectedMonthYear = this.currentYear;
          break;
        case 'quarter':
          this.selectedQuarter = this.currentQuarter;
          this.selectedQuarterYear = this.currentYear;
          break;
        case 'year':
          this.selectedYear = this.currentYear; // 默认为本年
          break;
        default:
          break;
      }
      setTimeout(() => this.updateDashboardCharts(), 200);
    },

    // 月份选择变化
    handleMonthChange() {
      this.updateMonthDataForSelection();
      setTimeout(() => this.updateDashboardCharts(), 200);
    },

    // 季度选择变化
    handleQuarterChange() {
      this.updateQuarterDataForSelection();
      setTimeout(() => this.updateDashboardCharts(), 200);
    },

    // 获取指定月份的天数
    getDaysInMonth(year, month) {
      return new Date(year, month + 1, 0).getDate();
    },

    // 生成周选项（本周、上周、二周前、三周前）
    generateWeekOptions() {
      const options = [];
      const weekNames = ['本周', '上周', '二周前', '三周前'];

      for (let i = 0; i < 4; i++) {
        options.push({
          value: i,
          label: weekNames[i]
        });
      }
      this.weekOptions = options;
      this.selectedWeek = 0; // 默认选中本周
    },

    // 日数据：动态生成（当前时间之前有数据，之后为0）
    generateDayData() {
      const dayData = this.dashboardData.day;
      const now = new Date();
      const currentHour = now.getHours();
      const isSelectedToday = this.selectedDayDate === this.currentDate;

      const baseConsultations = [12, 8, 5, 3, 6, 9, 15, 30, 55, 80, 105, 120, 115, 95, 102, 98, 110, 105, 90, 75, 60, 45, 30, 20];
      const basePhotoAnalysis = [5, 3, 2, 1, 3, 5, 8, 15, 25, 38, 45, 50, 48, 40, 42, 40, 45, 42, 38, 32, 28, 22, 18, 15];
      const baseActiveUsers = [9, 6, 4, 3, 5, 8, 12, 25, 45, 65, 82, 90, 85, 72, 78, 75, 82, 78, 70, 62, 55, 42, 35, 28];

      if (isSelectedToday) {
        const consultations = [...baseConsultations];
        const photoAnalysis = [...basePhotoAnalysis];
        const activeUsers = [...baseActiveUsers];

        // 当前小时及之后设为0
        for (let i = currentHour; i < 24; i++) {
          consultations[i] = 0;
          photoAnalysis[i] = 0;
          activeUsers[i] = 0;
        }

        dayData.consultations = consultations;
        dayData.photoAnalysis = photoAnalysis;
        dayData.activeUsers = activeUsers;
      } else {
        dayData.consultations = baseConsultations;
        dayData.photoAnalysis = basePhotoAnalysis;
        dayData.activeUsers = baseActiveUsers;
      }
    },

    // 周数据：动态更新（本周未到的天数为0）
    updateWeekDataForSelection(weekKey) {
      const weekData = this.dashboardData.week[weekKey];
      if (!weekData || weekKey !== 'week0') return; // 只处理本周数据

      const now = new Date();
      const currentDayOfWeek = now.getDay() || 7; // 1-7（周一=1，周日=7）

      // 本周未到的天数设为0
      const consultations = [...weekData.consultations];
      const photoAnalysis = [...weekData.photoAnalysis];
      const activeUsers = [...weekData.activeUsers];

      for (let i = currentDayOfWeek; i < 7; i++) {
        consultations[i] = 0;
        photoAnalysis[i] = 0;
        activeUsers[i] = 0;
      }

      weekData.consultations = consultations;
      weekData.photoAnalysis = photoAnalysis;
      weekData.activeUsers = activeUsers;
    },

    // 月数据：动态更新（当前月未到的日期为0）
    updateMonthDataForSelection() {
      const monthData = this.dashboardData.month;
      const daysInMonth = this.getDaysInMonth(this.selectedMonthYear, this.selectedMonth);
      const labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}日`);
      const isCurrentMonth = this.selectedMonthYear === this.currentYear && this.selectedMonth === this.currentMonth;
      const baseData = this.getMonthBaseData(this.selectedMonth, daysInMonth);

      if (isCurrentMonth) {
        const today = new Date().getDate();
        const consultations = [...baseData.consultations];
        const photoAnalysis = [...baseData.photoAnalysis];
        const activeUsers = [...baseData.activeUsers];

        // 今天之后的日期设为0
        for (let i = today; i < daysInMonth; i++) {
          consultations[i] = 0;
          photoAnalysis[i] = 0;
          activeUsers[i] = 0;
        }

        monthData.consultations = consultations;
        monthData.photoAnalysis = photoAnalysis;
        monthData.activeUsers = activeUsers;
      } else {
        monthData.consultations = baseData.consultations;
        monthData.photoAnalysis = baseData.photoAnalysis;
        monthData.activeUsers = baseData.activeUsers;
      }

      monthData.labels = labels;
      monthData.satisfaction = '97.3%';
    },

    // 季度数据：动态更新（当前季度未到的月份为0）
    updateQuarterDataForSelection() {
      const quarterData = this.dashboardData.quarter;
      const quarterLabels = this.getQuarterLabels(this.selectedQuarter);
      const isCurrentQuarter = this.selectedQuarterYear === this.currentYear && this.selectedQuarter === this.currentQuarter;
      const baseData = this.getQuarterBaseData(this.selectedQuarter, this.selectedQuarterYear);

      if (isCurrentQuarter) {
        const monthInQuarter = this.currentMonth % 3;
        const consultations = [...baseData.consultations];
        const photoAnalysis = [...baseData.photoAnalysis];
        const activeUsers = [...baseData.activeUsers];

        // 当前月份之后的月份设为0
        for (let i = monthInQuarter + 1; i < 3; i++) {
          consultations[i] = 0;
          photoAnalysis[i] = 0;
          activeUsers[i] = 0;
        }

        quarterData.consultations = consultations;
        quarterData.photoAnalysis = photoAnalysis;
        quarterData.activeUsers = activeUsers;
      } else {
        quarterData.consultations = baseData.consultations;
        quarterData.photoAnalysis = baseData.photoAnalysis;
        quarterData.activeUsers = baseData.activeUsers;
      }

      quarterData.labels = quarterLabels;
      quarterData.satisfaction = '97.0%';
    },

    // 年数据：动态更新（当前年未到的月份为0）
    updateYearDataForSelection() {
      const yearData = this.dashboardData.year[this.selectedYear];
      if (!yearData) return;

      const isCurrentYear = this.selectedYear === this.currentYear;
      if (isCurrentYear) {
        const currentMonth = new Date().getMonth();
        const consultations = [...yearData.consultations];
        const photoAnalysis = [...yearData.photoAnalysis];
        const activeUsers = [...yearData.activeUsers];

        // 当前月份之后的月份设为0
        for (let i = currentMonth + 1; i < 12; i++) {
          consultations[i] = 0;
          photoAnalysis[i] = 0;
          activeUsers[i] = 0;
        }

        yearData.consultations = consultations;
        yearData.photoAnalysis = photoAnalysis;
        yearData.activeUsers = activeUsers;
      }
    },

    // 月数据固定基础数据（修复刷新不一致问题）
    getMonthBaseData(month, daysInMonth) {
      // 固定的基础数据模板（31天，覆盖所有月份的天数需求）
      const baseValues = [
        160, 172, 158, 180, 190, 165, 175,
        162, 155, 178, 185, 192, 168, 170,
        159, 166, 177, 182, 195, 160, 173,
        188, 190, 185, 179, 167, 178, 189, 199, 172, 185
      ];

      // 根据月份调整基础数据（模拟不同月份的波动，保持固定规律）
      const monthAdjustment = [0.95, 0.98, 1.02, 1.05, 1.1, 1.08, 1.03, 1.06, 1.04, 1.07, 1.09, 1.12];
      const adjustRatio = monthAdjustment[month] || 1.0;

      // 截取对应天数的数据并应用月份调整
      const baseConsultations = baseValues
          .slice(0, daysInMonth)
          .map(val => Math.round(val * adjustRatio));

      // 派生其他数据（保持固定比例）
      const basePhotoAnalysis = baseConsultations.map(val => Math.round(val * 0.45));
      const baseActiveUsers = baseConsultations.map(val => Math.round(val * 0.85));

      return {
        consultations: baseConsultations,
        photoAnalysis: basePhotoAnalysis,
        activeUsers: baseActiveUsers
      };
    },

    // 根据季度获取对应的月份标签
    getQuarterLabels(quarter) {
      switch (quarter) {
        case 0: return ['1月', '2月', '3月'];
        case 1: return ['4月', '5月', '6月'];
        case 2: return ['7月', '8月', '9月'];
        case 3: return ['10月', '11月', '12月'];
        default: return ['10月', '11月', '12月'];
      }
    },

    // 根据季度获取基础数据
    getQuarterBaseData(quarter, year) {
      const yearGrowth = (year - 2022) * 0.1;
      const baseValues = {
        0: { baseConsultations: [3800, 4200, 4500], basePhotoAnalysis: [1600, 1800, 1950], baseActiveUsers: [3000, 3300, 3600] },
        1: { baseConsultations: [4600, 4800, 5200], basePhotoAnalysis: [2000, 2100, 2250], baseActiveUsers: [3700, 3900, 4100] },
        2: { baseConsultations: [5000, 5200, 5400], basePhotoAnalysis: [2300, 2400, 2500], baseActiveUsers: [4200, 4400, 4600] },
        3: { baseConsultations: [5500, 5800, 6000], basePhotoAnalysis: [2600, 2700, 2800], baseActiveUsers: [4700, 4900, 5100] }
      };
      const baseData = baseValues[quarter] || baseValues[3];

      return {
        consultations: baseData.baseConsultations.map(val => Math.round(val * (1 + yearGrowth))),
        photoAnalysis: baseData.basePhotoAnalysis.map(val => Math.round(val * (1 + yearGrowth))),
        activeUsers: baseData.baseActiveUsers.map(val => Math.round(val * (1 + yearGrowth)))
      };
    },

    // 获取各周期数据状态
    getWeekDataStatus() {
      return this.selectedWeek === 0 ? '数据更新中' : '完整数据';
    },
    getMonthDataStatus() {
      return (this.selectedMonthYear === this.currentYear && this.selectedMonth === this.currentMonth) ? '数据更新中' : '完整数据';
    },
    getQuarterDataStatus() {
      return (this.selectedQuarterYear === this.currentYear && this.selectedQuarter === this.currentQuarter) ? '数据更新中' : '完整数据';
    },
    getYearDataStatus() {
      return this.selectedYear === this.currentYear ? '数据更新中' : '完整数据';
    },

    // 更新图表数据
    updateDashboardCharts() {
      if (!this.isMounted) return;

      const data = this.currentDashboardData;
      if (!data) return;

      // 更新统计卡片
      const validConsultations = (data.consultations || []).filter(val => val > 0);
      const validPhotoAnalysis = (data.photoAnalysis || []).filter(val => val > 0);
      const validActiveUsers = (data.activeUsers || []).filter(val => val > 0);

      this.dashboardStats = {
        consultations: validConsultations.length > 0 ? validConsultations.reduce((a, b) => a + b, 0).toLocaleString() : '0',
        photoAnalysis: validPhotoAnalysis.length > 0 ? validPhotoAnalysis.reduce((a, b) => a + b, 0).toLocaleString() : '0',
        activeUsers: validActiveUsers.length > 0 ? validActiveUsers.reduce((a, b) => a + b, 0).toLocaleString() : '0',
        satisfaction: data.satisfaction || '0%'
      };

      // 强制重新渲染
      this.chartKey += 1;

      this.$nextTick(() => {
        // 运营趋势图表
        this.updateChart('trend', this.$refs.trendChart, 'line', {
          labels: data.labels || [],
          datasets: [
            {
              label: '咨询量',
              data: data.consultations || [],
              borderColor: '#1a6bc4',
              backgroundColor: 'rgba(26, 107, 196, 0.1)',
              tension: 0.3,
              fill: true,
              spanGaps: true
            },
            {
              label: '照片分析',
              data: data.photoAnalysis || [],
              borderColor: '#6c63ff',
              backgroundColor: 'rgba(108, 99, 255, 0.1)',
              tension: 0.3,
              fill: true,
              spanGaps: true
            },
            {
              label: '活跃用户',
              data: data.activeUsers || [],
              borderColor: '#ff9800',
              backgroundColor: 'rgba(255, 152, 0, 0.1)',
              tension: 0.3,
              fill: true,
              spanGaps: true
            }
          ]
        });

        // 用户行为图表
        this.updateChart('behavior', this.$refs.behaviorChart, 'bar', {
          labels: data.labels || [],
          datasets: [
            {
              label: '平均会话时长(分钟)',
              data: this.generateBehaviorData(data, data.labels ? data.labels.length : 0),
              backgroundColor: 'rgba(52, 161, 235, 0.7)',
              borderColor: 'rgb(52, 161, 235)',
              borderWidth: 1
            },
            {
              label: '满意度(%)',
              data: this.generateSatisfactionData(data, data.labels ? data.labels.length : 0),
              backgroundColor: 'rgba(76, 175, 80, 0.7)',
              borderColor: 'rgb(76, 175, 80)',
              borderWidth: 1
            }
          ]
        });
      });
    },

    generateBehaviorData(data, length) {
      return Array.from({ length }, (_, index) => {
        const hasData = data.consultations && data.consultations[index] > 0;
        return hasData ? 15 : 0;
      });
    },

    generateSatisfactionData(data, length) {
      return Array.from({ length }, (_, index) => {
        const hasData = data.consultations && data.consultations[index] > 0;
        return hasData ? 95 : 0;
      });
    },

    // 图表更新封装
    updateChart(chartKey, canvasElement, chartType, chartData) {
      if (!this.isMounted || !canvasElement) return;

      this.safeDestroyChart(chartKey);
      this.cleanupCanvas(canvasElement);

      const ctx = canvasElement.getContext('2d');
      if (ctx) {
        try {
          this.charts[chartKey] = new Chart(ctx, {
            type: chartType,
            data: chartData,
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                  grid: { color: 'rgba(0, 0, 0, 0.05)' },
                  ticks: { callback: value => value === 0 ? '0' : value }
                },
                x: { grid: { display: false } }
              },
              plugins: {
                legend: { position: 'top' },
                tooltip: {
                  callbacks: {
                    label: context => {
                      const label = context.dataset.label || '';
                      const value = context.parsed.y;
                      return value === 0 ? `${label}: 暂无数据` : `${label}: ${value}`;
                    }
                  }
                }
              },
              animation: false
            }
          });
        } catch (error) {
          console.error(`创建图表 ${chartKey} 时出错:`, error);
          this.cleanupCanvas(canvasElement);
        }
      }
    },

    // Canvas清理
    cleanupCanvas(canvasElement) {
      if (!canvasElement) return;
      try {
        const ctx = canvasElement.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
        if (canvasElement.chart) delete canvasElement.chart;
        const originalWidth = canvasElement.width;
        const originalHeight = canvasElement.height;
        canvasElement.width = originalWidth;
        canvasElement.height = originalHeight;
      } catch (error) {
        console.warn('清理 Canvas 时出错:', error);
      }
    },

    // 安全销毁图表
    safeDestroyChart(chartKey) {
      if (this.charts[chartKey]) {
        try {
          if (typeof this.charts[chartKey].stop === 'function') this.charts[chartKey].stop();
          if (this.charts[chartKey].canvas) delete this.charts[chartKey].canvas.chart;
          if (typeof this.charts[chartKey].destroy === 'function') this.charts[chartKey].destroy();
        } catch (error) {
          console.warn(`销毁图表 ${chartKey} 时出错:`, error);
        } finally {
          this.charts[chartKey] = null;
        }
      }
    }
  },
  beforeUnmount() {
    console.log('Unmounting DashboardView, cleaning up charts...');
    this.isMounted = false;
    Object.keys(this.charts).forEach(key => this.safeDestroyChart(key));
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
.data-status {
  font-size: 14px;
  color: #666;
  font-weight: normal;
  margin-left: 10px;
}
.chart-filters {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}
.chart-filters label {
  margin-right: 8px;
  font-weight: 500;
}
.chart-filters select, .chart-filters input {
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
.date-picker-container {
  display: flex;
  align-items: center;
  gap: 8px;
}
.date-picker-container input[type="date"] {
  cursor: pointer;
}
.week-selector-container {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.week-select {
  min-width: 120px;
}
.month-selector-container, .quarter-selector-container, .year-selector-container {
  display: flex;
  align-items: center;
  gap: 8px;
}
.refresh-btn {
  padding: 6px 12px;
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #333;
  transition: all 0.2s ease;
  margin-left: 10px;
}
.refresh-btn:hover:not(:disabled) {
  background-color: #e9ecef;
  border-color: #adb5bd;
}
.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}
.stat-card {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.stat-card i {
  font-size: 2em;
  margin-bottom: 10px;
}
.stat-value {
  font-size: 1.8em;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}
.stat-title {
  color: #666;
  font-size: 0.9em;
}
.chart-wrapper {
  width: 100%;
  height: 400px;
  position: relative;
}
</style>