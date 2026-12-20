<template>
  <aside class="sidebar">
    <div class="logo">
      Axiom Quant
    </div>

    <nav class="navigation">
      <router-link
          v-for="item in navigationItems"
          :key="item.path"
          :to="item.path"
          class="navigation-item"
          active-class="active"
      >
        <el-icon>
          <component :is="item.icon" />
        </el-icon>
        <span>{{ item.title }}</span>
      </router-link>
    </nav>

    <!-- 当前用户信息 -->
    <div class="user-info">
      <el-avatar
          :size="36"
          :style="{ backgroundColor: userStore.user.avatarColor }"
      >
        <el-icon :size="20">
          <UserFilled />
        </el-icon>
      </el-avatar>

      <div class="user-detail">
        <div class="user-name">
          临时用户
        </div>
        <div class="user-type">
          {{ userStore.user.userId.slice(0, 8) }}
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import {
  TrendCharts,
  Calendar,
  DataAnalysis,
  Operation,
  Briefcase,
  UserFilled,
} from "@element-plus/icons-vue";

import { useUserStore } from "@/stores/user";

// 获取当前用户 Store
const userStore = useUserStore();

// 一级业务导航
const navigationItems = [
  {
    title: "行情中心",
    path: "/quote",
    icon: TrendCharts,
  },
  {
    title: "市场日历",
    path: "/calendar",
    icon: Calendar,
  },
  {
    title: "基本面分析",
    path: "/fundamental",
    icon: DataAnalysis,
  },
  {
    title: "策略研究",
    path: "/strategy",
    icon: Operation,
  },
  {
    title: "投资组合",
    path: "/portfolio",
    icon: Briefcase,
  },
];
</script>

<style scoped lang="less">
.sidebar {
  width: 150px;
  height: 100%;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: #1f2937;
  color: #ffffff;
}

.logo {
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 0 20px;
  font-size: 18px;
  font-weight: 600;
}

.navigation {
  padding: 12px;
}

.navigation-item {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 44px;
  padding: 0 12px;
  margin-bottom: 4px;
  border-radius: 6px;
  color: #cbd5e1;
  text-decoration: none;
  font-size: 14px;
}

.navigation-item:hover {
  background: #374151;
  color: #ffffff;
}

.navigation-item.active {
  background: #374151;
  color: #60a5fa;
}

// 当前用户信息
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: auto;
  padding: 16px 12px;
  border-top: 1px solid #374151;
}

.user-detail {
  min-width: 0;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
}

.user-type {
  margin-top: 4px;
  font-size: 11px;
  color: #9ca3af;
}
</style>