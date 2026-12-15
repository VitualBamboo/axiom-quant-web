<template>
  <div class="quote-workbench">
    <!-- 第一行：搜索 + 周期 + 指数导航 -->
    <div class="workbench-top-bar">
      <SymbolToolbar
          ref="toolbarRef"
          :period="activePeriod"
          @change-symbol="handleChangeSymbol"
          @change-period="handleChangePeriod"
      />

      <IndexNavigator
          ref="indexNavRef"
          v-model="selectedIndexCode"
          @index-change="handleIndexChange"
          @select-stock="handleSelectComponentStock"
      />
    </div>

    <!-- 第二行：当前标的与估值指标 -->
    <div class="workbench-metrics-bar">
      <ValuationBar :stock-code="currentSymbol" />
    </div>

    <!-- 主工作区：K线图 -->
    <div class="workbench-chart-section">
      <KlineChart :symbol="currentSymbol" :period="activePeriod" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import SymbolToolbar from "./components/SymbolToolbar.vue";
import IndexNavigator from "./components/IndexNavigator.vue";
import ValuationBar from "./components/ValuationBar.vue";
import KlineChart from "./components/KlineChart.vue";

const currentSymbol = ref("002001");
const selectedIndexCode = ref("");
const activePeriod = ref(0);

const toolbarRef = ref(null);
const indexNavRef = ref(null);

function handleIndexChange() {
  if (toolbarRef.value) {
    toolbarRef.value.clearInput();
  }
}

function handleChangeSymbol(stockCode) {
  currentSymbol.value = stockCode;
  selectedIndexCode.value = "";
}

function handleSelectComponentStock(stockCode) {
  currentSymbol.value = stockCode;
}

function handleChangePeriod(period) {
  activePeriod.value = period;
}

function handleKeyDown(event) {
  const tag = document.activeElement && document.activeElement.tagName;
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
  padding: 8px 12px 12px;
  box-sizing: border-box;
  background-color: #ffffff;
}

.workbench-top-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 8px;
}

.workbench-metrics-bar {
  padding-bottom: 8px;
}

.workbench-chart-section {
  width: 100%;
}
</style>