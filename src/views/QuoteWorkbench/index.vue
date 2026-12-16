
<template>
  <div class="quote-workbench">

    <!-- 左侧证券导航 -->
    <aside class="security-sidebar">
      <IndexNavigator
          ref="indexNavRef"
          v-model="selectedIndexCode"
          @index-change="handleIndexChange"
          @select-stock="handleSelectComponentStock"
      />
    </aside>

    <!-- 右侧行情工作区 -->
    <main class="workbench-main">

      <!-- 股票工具栏 -->
      <div class="workbench-top-bar">
        <SymbolToolbar
            ref="toolbarRef"
            :period="activePeriod"
            @change-symbol="handleChangeSymbol"
            @change-period="handleChangePeriod"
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
import { ref, onMounted, onBeforeUnmount } from "vue";

import IndexNavigator from "./components/IndexNavigator.vue";
import SymbolToolbar from "./components/SymbolToolbar.vue";
import ValuationBar from "./components/ValuationBar.vue";
import KlineChart from "./components/KlineChart.vue";

// 当前行情证券
const currentSymbol = ref("002001");

// 当前导航指数
const selectedIndexCode = ref("");

// 当前K线周期
const activePeriod = ref(0);

const toolbarRef = ref(null);
const indexNavRef = ref(null);

// 切换指数时清理股票输入框
function handleIndexChange() {
  if (toolbarRef.value) {
    toolbarRef.value.clearInput();
  }
}

// 通过工具栏输入股票代码
function handleChangeSymbol(stockCode) {
  currentSymbol.value = stockCode;

  // 手动搜索股票后，收起当前指数列表
  selectedIndexCode.value = "";
}

// 通过左侧成分股选择股票
function handleSelectComponentStock(stockCode) {
  currentSymbol.value = stockCode;
}

// 切换K线周期
function handleChangePeriod(period) {
  activePeriod.value = period;
}

// 键盘左右切换成分股
function handleKeyDown(event) {
  const tag = document.activeElement?.tagName;

  if (tag === "INPUT" || tag === "TEXTAREA") {
    return;
  }

  if (!indexNavRef.value) {
    return;
  }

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
  flex: 0 0 220px;
  width: 220px;
  min-width: 220px;
  height: 100%;
  overflow: hidden;
  border-right: 1px solid #e4e7ed;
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
