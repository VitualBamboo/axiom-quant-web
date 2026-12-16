
<template>
  <div class="quote-workbench">

    <!-- 左侧证券导航 -->
    <aside class="security-sidebar">
      <Watchlist
          :stocks="watchlist"
          :model-value="currentSymbol"
          @select-stock="handleSelectWatchlistStock"
          @remove-stock="handleRemoveWatchlistStock"
      />

      <div class="sidebar-divider"></div>

      <div class="index-navigator-section">
        <IndexNavigator
            ref="indexNavRef"
            v-model="selectedIndexCode"
            @index-change="handleIndexChange"
            @select-stock="handleSelectComponentStock"
        />
      </div>
    </aside>

    <!-- 右侧行情工作区 -->
    <main class="workbench-main">

      <!-- 股票工具栏 -->
      <div class="workbench-top-bar">
        <SymbolToolbar
            ref="toolbarRef"
            :period="activePeriod"
            :is-watchlisted="isWatchlisted"
            @change-symbol="handleChangeSymbol"
            @change-period="handleChangePeriod"
            @toggle-watchlist="handleToggleWatchlist"
        />
      </div>

      <!-- 估值信息 -->
      <div class="workbench-metrics-bar">
        <ValuationBar :stock-code="currentSymbol" />
      </div>

      <!-- K线图 -->
      <div class="workbench-chart-section">
        <KlineChart
            :symbol="currentSymbol"
            :period="activePeriod"
        />
      </div>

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
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background-color: #ffffff;
}

/* 左侧证券导航区域 */
.security-sidebar {
  display: flex;
  flex-direction: column;
  flex: 0 0 220px;
  width: 220px;
  min-width: 220px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  border-right: 1px solid #e4e7ed;
}

.sidebar-divider {
  flex-shrink: 0;
  border-top: 1px solid #ebeef5;
}

.index-navigator-section {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* 右侧行情区域 */
.workbench-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 8px 12px 12px;
  overflow: hidden;
}

.workbench-top-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 8px;
}

.workbench-metrics-bar {
  flex-shrink: 0;
  padding-bottom: 8px;
}

.workbench-chart-section {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
</style>
