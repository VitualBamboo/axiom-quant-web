<template>
  <div class="quote-workbench">
    <!-- 左侧证券导航 -->
    <aside class="security-sidebar">
      <!-- 自选股卡片 -->
      <section class="panel-card watchlist-card">
        <Watchlist
            :stocks="watchlist"
            :model-value="currentStock"
            @select-stock="handleSelectWatchlistStock"
            @remove-stock="handleRemoveWatchlistStock"
        />
      </section>

      <!-- 常见指数卡片 -->
      <section class="panel-card index-card">
        <IndexNavigator
            ref="indexNavRef"
            v-model="selectedIndexCode"
            @index-change="handleIndexChange"
            @select-stock="handleSelectComponentStock"
        />
      </section>
    </aside>

    <!-- 右侧行情工作区 -->
    <main class="workbench-main">
      <!-- 顶部工具栏卡片 -->
      <header class="panel-card workbench-top-bar">
        <SymbolToolbar
            ref="toolbarRef"
            :period="activePeriod"
            :is-watchlisted="isWatchlisted"
            @change-symbol="handleChangeSymbol"
            @change-period="handleChangePeriod"
            @toggle-watchlist="handleToggleWatchlist"
        />
      </header>

      <!-- 估值指标卡片 -->
      <section class="panel-card workbench-metrics-bar">
        <ValuationBar :stock-code="currentStock.stockCode" />
      </section>

      <!-- K线图主卡片 -->
      <section class="panel-card workbench-chart-section">
        <KlineChart
            :stock="currentStock"
            :period="activePeriod"
        />
      </section>
    </main>
  </div>
</template>

<script setup>
import SymbolToolbar from "./components/SymbolToolbar.vue";
import Watchlist from "./components/Watchlist.vue";
import IndexNavigator from "./components/IndexNavigator.vue";
import ValuationBar from "./components/ValuationBar.vue";
import KlineChart from "./components/KlineChart.vue";

import { useQuoteWorkbench } from "./composables/useQuoteWorkbench";

const {
  watchlist,
  currentStock,
  isWatchlisted,
  selectedIndexCode,
  activePeriod,
  toolbarRef,
  indexNavRef,
  handleSelectWatchlistStock,
  handleRemoveWatchlistStock,
  handleToggleWatchlist,
  handleIndexChange,
  handleChangeSymbol,
  handleSelectComponentStock,
  handleChangePeriod,
} = useQuoteWorkbench();
</script>

<style scoped lang="less">
.quote-workbench {
  /* 主题变量：浅色工作台 */
  --wb-canvas-bg: #f3f5f8;      /* 底层画布灰 */
  --wb-card-bg: #ffffff;        /* 卡片纯白 */
  --wb-border-color: #e5e8ef;   /* 极细描边 */
  --wb-radius: 10px;            /* 统一圆角 */
  --wb-gap: 10px;               /* 模块统一间距 */
  --wb-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);

  display: flex;
  gap: var(--wb-gap);
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding: var(--wb-gap);
  box-sizing: border-box;
  overflow: hidden;
  background-color: var(--wb-canvas-bg);
}

/* 通用卡片基类 */
.panel-card {
  background-color: var(--wb-card-bg);
  border: 1px solid var(--wb-border-color);
  border-radius: var(--wb-radius);
  box-shadow: var(--wb-shadow);
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

/* 左侧证券导航栏 */
.security-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--wb-gap);
  flex: 0 0 240px;
  width: 240px;
  min-width: 220px;
  height: 100%;
  min-height: 0;
}

/* 自选股卡片：按内容自适应，最高占左侧 44% */
.watchlist-card {
  flex: 0 0 auto;
  max-height: 44%;
  display: flex;
  flex-direction: column;
}

/* 指数成分股卡片：占满左侧剩余高度 */
.index-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 右侧行情主工作区 */
.workbench-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wb-gap);
  min-width: 0;
  min-height: 0;
}

/* 顶部工具栏卡片 */
.workbench-top-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 14px;
}

/* 估值指标卡片 */
.workbench-metrics-bar {
  flex-shrink: 0;
  padding: 10px 14px;
}

/* K线图主卡片：尽可能铺满视觉中心 */
.workbench-chart-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 8px 10px 10px;
}
</style>