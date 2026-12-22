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

      <!-- 精选指数卡片 -->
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
      <!-- 股票工具栏卡片 -->
      <header class="panel-card workbench-top-bar">
        <StockSearch
            :clear-count="searchClearCount"
            @select="handleChangeStock"
        />
        <StockToolbar
            :period="activePeriod"
            :is-watchlisted="isWatchlisted"
            @change-period="handleChangePeriod"
            @toggle-watchlist="handleToggleWatchlist"
        />
      </header>

      <!-- 估值指标卡片 -->
      <section class="panel-card workbench-metrics-bar">
        <ValuationBar :stock="currentStock" />
      </section>

      <!-- K线图卡片 -->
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
import StockToolbar from "@/modules/toolbar/components/StockToolbar.vue";
import ValuationBar from "@/modules/fundamental/components/ValuationBar.vue";
import KlineChart from "@/modules/quote/components/KlineChart.vue";
import StockSearch from "@/modules/stock/components/StockSearch.vue";
import IndexNavigator from "@/modules/index/components/IndexNavigator.vue";
import Watchlist from "@/modules/watchlist/components/Watchlist.vue";

import { useQuote } from "../composables/useQuote.js";

const {
  watchlist,
  currentStock,
  isWatchlisted,
  selectedIndexCode,
  activePeriod,
  searchClearCount,
  indexNavRef,
  handleSelectWatchlistStock,
  handleRemoveWatchlistStock,
  handleToggleWatchlist,
  handleIndexChange,
  handleChangeStock,
  handleSelectComponentStock,
  handleChangePeriod,
} = useQuote();
</script>

<style scoped lang="less">
.quote-workbench {
  /* 主题变量：浅色工作台 */
  --wb-canvas-bg: #f3f5f8;
  --wb-card-bg: #ffffff;
  --wb-border-color: #e5e8ef;
  --wb-radius: 10px;
  --wb-gap: 10px;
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

.panel-card {
  background-color: var(--wb-card-bg);
  border: 1px solid var(--wb-border-color);
  border-radius: var(--wb-radius);
  box-shadow: var(--wb-shadow);
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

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

.watchlist-card {
  flex: 0 0 auto;
  max-height: 44%;
  display: flex;
  flex-direction: column;
}

.index-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.workbench-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wb-gap);
  min-width: 0;
  min-height: 0;
}

.workbench-top-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 14px;
}

.workbench-metrics-bar {
  flex-shrink: 0;
  padding: 10px 14px;
}

.workbench-chart-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 8px 10px 10px;
}
</style>
