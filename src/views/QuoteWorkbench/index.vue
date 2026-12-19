<template>
  <div class="quote-workbench">

    <!-- 左侧证券导航（拆成两张独立卡片） -->
    <aside class="security-sidebar">
      <section class="panel-card watchlist-card">
        <Watchlist
            :stocks="watchlist"
            :model-value="currentSymbol"
            @select-stock="handleSelectWatchlistStock"
            @remove-stock="handleRemoveWatchlistStock"
        />
      </section>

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
        <ValuationBar :stock-code="currentSymbol" />
      </section>

      <!-- K线图主卡片 -->
      <section class="panel-card workbench-chart-section">
        <KlineChart
            :symbol="currentSymbol"
            :period="activePeriod"
        />
      </section>
    </main>

  </div>
</template>


<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { storeToRefs } from "pinia";
import { ElMessage } from "element-plus";

import SymbolToolbar from "./components/SymbolToolbar.vue";
import Watchlist from "./components/Watchlist.vue";
import IndexNavigator from "./components/IndexNavigator.vue";
import ValuationBar from "./components/ValuationBar.vue";
import KlineChart from "./components/KlineChart.vue";
import { useWatchlistStore } from "@/stores/watchlist";

// ==================== 自选股 Store ====================

const watchlistStore = useWatchlistStore();

// 页面初始化时读取本地自选股
watchlistStore.loadFromStorage();

// 从 Store 中获取响应式自选股列表
const { stocks: watchlist } = storeToRefs(watchlistStore);

// ==================== 当前行情状态 ====================

// 当前行情证券
const currentSymbol = ref("002001");

// 当前证券是否已加入自选
const isWatchlisted = computed(() => {
  return watchlistStore.isWatchlisted(currentSymbol.value);
});

// 当前导航指数
const selectedIndexCode = ref("");

// 当前 K 线周期
const activePeriod = ref(0);

const toolbarRef = ref(null);
const indexNavRef = ref(null);

// ==================== 自选股操作 ====================

// 通过自选股切换证券
function handleSelectWatchlistStock(stockCode) {
  currentSymbol.value = stockCode;
  selectedIndexCode.value = "";
}

// 删除自选股
function handleRemoveWatchlistStock(stockCode) {
  const success = watchlistStore.removeStock(stockCode);

  if (success) {
    ElMessage.success("已取消自选");
  }
}

// 添加或取消当前证券的自选状态
function handleToggleWatchlist() {
  const stockCode = currentSymbol.value;

  if (!stockCode) return;

  if (watchlistStore.isWatchlisted(stockCode)) {
    watchlistStore.removeStock(stockCode);
    ElMessage.success("已取消自选");
  } else {
    const success = watchlistStore.addStock({
      stockCode,
      stockName: stockCode,
    });

    if (success) {
      ElMessage.success("已加入自选");
    }
  }
}

// ==================== 证券切换 ====================

// 切换指数时清理股票输入框
function handleIndexChange() {
  if (toolbarRef.value) {
    toolbarRef.value.clearInput();
  }
}

// 通过工具栏输入股票代码
function handleChangeSymbol(stockCode) {
  currentSymbol.value = stockCode;
  selectedIndexCode.value = "";
}

// 通过指数成分股选择股票
function handleSelectComponentStock(stockCode) {
  currentSymbol.value = stockCode;
}

// 切换 K 线周期
function handleChangePeriod(period) {
  activePeriod.value = period;
}

// ==================== 键盘操作 ====================

// 键盘左右切换成分股
function handleKeyDown(event) {
  const tag = document.activeElement?.tagName;

  if (tag === "INPUT" || tag === "TEXTAREA") {
    return;
  }

  if (!indexNavRef.value) return;

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    indexNavRef.value.goPre();
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    indexNavRef.value.goNext();
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeyDown);
});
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