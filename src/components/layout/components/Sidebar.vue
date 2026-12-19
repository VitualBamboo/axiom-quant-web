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
  </aside>
</template>

<script setup>
import {
  TrendCharts,
  Calendar,
  DataAnalysis,
  Operation,
  Briefcase,
} from "@element-plus/icons-vue";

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
  background: #1f2937;
  color: #ffffff;
}

.logo {
  height: 64px;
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
</style>
