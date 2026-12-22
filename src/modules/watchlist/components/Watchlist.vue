<template>
  <div class="watchlist">
    <div class="watchlist-header">
      <span class="watchlist-title">自选股</span>
      <span class="watchlist-count">{{ watchlistStore.stocks.length }}</span>
    </div>

    <div
        ref="watchlistContentRef"
        class="watchlist-content"
        tabindex="0"
    >
      <div
          v-for="item in watchlistStore.stocks"
          :key="`${item.market}_${item.stockCode}`"
          class="watchlist-item"
          :class="{
            'is-active':
              item.market === modelValue?.market &&
              item.stockCode === modelValue?.stockCode
          }"
          @click="selectStock(item)"
      >
        <span class="stock-name">
          {{ item.stockName || item.stockCode }}
        </span>

        <span class="stock-code">
          {{ item.stockCode }}
        </span>

        <button
            class="remove-button"
            title="取消自选"
            @click.stop="removeStock(item)"
        >
          ×
        </button>
      </div>

      <div v-if="watchlistStore.stocks.length === 0" class="empty-message">
        暂无自选股
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useWatchlistStore } from "../stores/watchlistStore.js";
import { useKeyboard } from "@/composables/useKeyboard.js";

const watchlistStore = useWatchlistStore();

const props = defineProps({
  modelValue: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits([
  "select-stock",
]);

const watchlistContentRef = ref(null);

onMounted(() => {
  watchlistStore.loadFromStorage();
});

// 选择自选股
function selectStock(item) {
  emit("select-stock", item);
  watchlistContentRef.value?.focus();
}

// 删除自选股
function removeStock(item) {
  watchlistStore.removeStock(item);
  watchlistContentRef.value?.focus();
}

// 键盘上下切换自选股
function changeStock(direction) {
  const stocks = watchlistStore.stocks;

  if (!stocks.length) return;

  const currentIndex = stocks.findIndex(
      item =>
          item.market === props.modelValue?.market &&
          item.stockCode === props.modelValue?.stockCode
  );

  let nextIndex = currentIndex + direction;

  if (nextIndex < 0) {
    nextIndex = stocks.length - 1;
  } else if (nextIndex >= stocks.length) {
    nextIndex = 0;
  }

  selectStock(stocks[nextIndex]);
}

function goPre() {
  changeStock(-1);
}

function goNext() {
  changeStock(1);
}

useKeyboard(watchlistContentRef, {
  onPrevious: goPre,
  onNext: goNext,
});
</script>

<style scoped lang="less">
.watchlist {
  display: flex;
  flex-direction: column;
  flex: 0 0 240px;
  min-height: 0;
  overflow: hidden;
}

.watchlist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  padding: 0 12px;
  border-bottom: 1px solid #ebeef5;
}

.watchlist-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.watchlist-count {
  font-size: 11px;
  color: #909399;
}

.watchlist-content {
  flex: 1;
  min-height: 0;
  padding: 4px 0;
  overflow-y: auto;
  outline: none;
}

.watchlist-item {
  display: flex;
  align-items: center;
  min-height: 34px;
  padding: 0 8px 0 12px;
  cursor: pointer;

  &:hover {
    background-color: #f5f7fa;

    .remove-button {
      visibility: visible;
    }
  }

  &.is-active {
    background-color: #ecf5ff;

    .stock-name,
    .stock-code {
      color: #409eff;
    }
  }
}

.stock-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 12px;
  color: #606266;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stock-code {
  flex-shrink: 0;
  margin-left: 6px;
  font-size: 11px;
  color: #909399;
}

.remove-button {
  flex-shrink: 0;
  width: 20px;
  height: 22px;
  margin-left: 4px;
  padding: 0;
  border: none;
  background: transparent;
  color: #909399;
  font-size: 17px;
  cursor: pointer;
  visibility: hidden;

  &:hover {
    color: #f56c6c;
  }
}

.empty-message {
  padding: 14px 12px;
  font-size: 12px;
  color: #909399;
  text-align: center;
}
</style>