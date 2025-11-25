<template>
  <div class="app">
    <!-- 侧边栏 -->
    <Sidebar
        :collapsed="sidebarCollapsed"
        :active-tab="activeTab"
        :analytics-menu-open="analyticsMenuOpen"
        :user="user"
        @toggle-sidebar="toggleSidebar"
        @tab-change="changeTab"
        @toggle-analytics-menu="toggleAnalyticsMenu"
    />

    <!-- 主内容区域 -->
    <div class="main-content">
      <div class="content-header">
        <h1 class="page-title">{{ pageTitle }}</h1>
        <!-- 退出登录按钮 -->
        <button class="logout-btn" @click="$emit('logout')">
          <i class="icon icon-logout"></i>
          <span>退出登录</span>
        </button>
      </div>

      <div class="content-wrapper">
        <!-- 智能问答页面 -->
        <Chat v-if="activeTab === 'chat'" />

        <!-- 照片识别页面 -->
        <PhotoAnalysis v-if="activeTab === 'photo'" />

        <!-- 知识库页面 -->
        <KnowledgeBase v-if="activeTab === 'knowledge'" />

        <!-- 咨询热点分析页面 -->
        <HotspotAnalysis v-if="activeTab === 'analytics-hotspot'" />

        <!-- 会话深度分析页面 -->
        <SessionAnalysis v-if="activeTab === 'analytics-session'" />

        <!-- 用户画像构建页面 -->
        <UserProfile v-if="activeTab === 'analytics-profile'" />

        <!-- 运营数据看板页面 -->
        <Dashboard v-if="activeTab === 'analytics-dashboard'" />
      </div>
    </div>
  </div>
</template>

<script>
import Sidebar from '../components/AppSidebar.vue'
import Chat from '../components/ChatComponent.vue'
import PhotoAnalysis from '../components/PhotoAnalysis.vue'
import KnowledgeBase from '../components/KnowledgeBase.vue'
import HotspotAnalysis from '../components/Analytics/HotspotAnalysis.vue'
import SessionAnalysis from '../components/Analytics/SessionAnalysis.vue'
import UserProfile from '../components/Analytics/UserProfile.vue'
import Dashboard from '../components/Analytics/DashboardView.vue'

export default {
  name: 'MainContent',
  components: {
    Sidebar,
    Chat,
    PhotoAnalysis,
    KnowledgeBase,
    HotspotAnalysis,
    SessionAnalysis,
    UserProfile,
    Dashboard
  },
  props: {
    user: Object
  },
  emits: ['logout'],
  data() {
    return {
      sidebarCollapsed: false,
      activeTab: 'chat',
      analyticsMenuOpen: false
    }
  },
  computed: {
    pageTitle() {
      switch(this.activeTab) {
        case 'chat': return '智能问答与咨询'
        case 'photo': return '照片识别与皮肤分析'
        case 'knowledge': return '医美知识库建设'
        case 'analytics-hotspot': return '咨询热点分析'
        case 'analytics-session': return '会话深度分析'
        case 'analytics-profile': return '用户画像构建'
        case 'analytics-dashboard': return '运营数据看板'
        default: return '科宏医美智能体'
      }
    }
  },
  methods: {
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
    changeTab(tab) {
      this.activeTab = tab
    },
    toggleAnalyticsMenu() {
      this.analyticsMenuOpen = !this.analyticsMenuOpen
      if (!this.activeTab.startsWith('analytics') && this.analyticsMenuOpen) {
        this.activeTab = 'analytics-hotspot'
      }
    }
  }
}
</script>

<style scoped>
/* 新增：退出登录按钮样式（与知识库新增按钮风格一致） */
.logout-btn {
  height: 40px;
  padding: 0 20px;
  border: 1px solid #409EFF;
  background-color: #ECF5FF;
  color: #409EFF;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.logout-btn:hover {
  background-color: #409EFF;
  color: white;
}

.logout-btn i {
  margin-right: 6px;
}

/* 原有样式保持不变 */
.app {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #f5f7fa;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  z-index: 10;
}

.page-title {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.content-wrapper {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}
</style>