<template>
  <div class="stock-toolbar">
    <!-- 自选五角星 -->
    <el-tooltip
        :content="isWatchlisted ? '取消自选' : '加入自选'"
        placement="top"
    >
      <el-button
          class="watchlist-button"
          text
          :type="isWatchlisted ? 'warning' : 'default'"
          @click="handleToggleWatchlist"
      >
        <el-icon :size="20">
          <StarFilled v-if="isWatchlisted" />
          <Star v-else />
        </el-icon>
      </el-button>
    </el-tooltip>

    <!-- K线周期 -->
    <el-button-group>
      <el-button
          size="small"
          :type="period === 0 ? 'primary' : 'default'"
          @click="handleChangePeriod(0)"
      >
        日K
      </el-button>

      <el-button
          size="small"
          :type="period === 1 ? 'primary' : 'default'"
          @click="handleChangePeriod(1)"
      >
        周K
      </el-button>

      <el-button
          size="small"
          :type="period === 2 ? 'primary' : 'default'"
          @click="handleChangePeriod(2)"
      >
        月K
      </el-button>

      <el-button
          size="small"
          :type="period === 3 ? 'primary' : 'default'"
          @click="handleChangePeriod(3)"
      >
        年K
      </el-button>
    </el-button-group>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Star, StarFilled } from "@element-plus/icons-vue";
import { useWatchlistStore } from "@/modules/watchlist/stores/watchlistStore";

const props = defineProps({
  period: {
    type: Number,
    default: 0,
  },
  stock: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits([
  "change-period",
]);

const watchlistStore = useWatchlistStore();

const isWatchlisted = computed(() => {
  return watchlistStore.isWatchlisted(props.stock);
});

// 切换 K 线周期
function handleChangePeriod(targetPeriod) {
  emit("change-period", targetPeriod);
}

// 切换自选股
function handleToggleWatchlist() {
  if (!props.stock) return;

  if (isWatchlisted.value) {
    watchlistStore.removeStock(props.stock);
  } else {
    watchlistStore.addStock(props.stock);
  }
}
</script>

<style scoped lang="less">
.stock-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.watchlist-button {
  padding: 4px;
  border: none;
  box-shadow: none;
  background: transparent;
  font-size: 20px;
}

.watchlist-button:hover,
.watchlist-button:focus,
.watchlist-button:active {
  border: none;
  box-shadow: none;
  background: transparent;
}
</style>