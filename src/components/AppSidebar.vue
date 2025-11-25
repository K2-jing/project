<template>
  <div class="sidebar" :class="{ collapsed: collapsed }">
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <i class="icon icon-menu"></i>
        <h2>科宏医美智能体</h2>
      </div>
      <button class="sidebar-toggle" @click="$emit('toggle-sidebar')">
        <i class="icon icon-menu"></i>
      </button>
    </div>
    
    <div class="user-profile">
      <div class="user-avatar">
        <i class="icon icon-user"></i>
      </div>
      <div class="user-name">{{ user.name }}</div>
    </div>
    
    <div class="sidebar-menu">
      <div 
        class="menu-item" 
        :class="{ active: activeTab === 'chat' }"
        @click="$emit('tab-change', 'chat')"
      >
        <i class="icon icon-chat"></i>
        <span>智能问答</span>
      </div>
      <div 
        class="menu-item" 
        :class="{ active: activeTab === 'photo' }"
        @click="$emit('tab-change', 'photo')"
      >
        <i class="icon icon-photo"></i>
        <span>照片分析</span>
      </div>
      <div 
        class="menu-item" 
        :class="{ active: activeTab === 'knowledge' }"
        @click="$emit('tab-change', 'knowledge')"
      >
        <i class="icon icon-book"></i>
        <span>医美知识库</span>
      </div>
      <div 
        class="menu-item analytics-menu" 
        :class="{ active: activeTab.startsWith('analytics') }"
        @click="$emit('toggle-analytics-menu')"
      >
        <i class="icon icon-chart"></i>
        <span>数据分析</span>
        <i class="icon" :class="analyticsMenuOpen ? 'icon-arrow-down' : 'icon-arrow-right'" style="margin-left: auto;"></i>
      </div>
      
      <!-- 数据分析子菜单 -->
      <div class="analytics-submenu" :class="{ open: analyticsMenuOpen }">
        <div 
          class="menu-item" 
          :class="{ active: activeTab === 'analytics-hotspot' }"
          @click="$emit('tab-change', 'analytics-hotspot')"
        >
          <span>咨询热点分析</span>
        </div>
        <div 
          class="menu-item" 
          :class="{ active: activeTab === 'analytics-session' }"
          @click="$emit('tab-change', 'analytics-session')"
        >
          <span>会话深度分析</span>
        </div>
        <div 
          class="menu-item" 
          :class="{ active: activeTab === 'analytics-profile' }"
          @click="$emit('tab-change', 'analytics-profile')"
        >
          <span>用户画像构建</span>
        </div>
        <div 
          class="menu-item" 
          :class="{ active: activeTab === 'analytics-dashboard' }"
          @click="$emit('tab-change', 'analytics-dashboard')"
        >
          <span>运营数据看板</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AppSidebar',
  props: {
    collapsed: Boolean,
    activeTab: String,
    analyticsMenuOpen: Boolean,
    user: Object
  },
  emits: ['toggle-sidebar', 'tab-change', 'toggle-analytics-menu']
}
</script>