
<template>
  <div class="symbol-toolbar">
    <el-input
        v-model="inputStockCode"
        placeholder="请输入股票代码"
        size="small"
        clearable
        style="width: 170px"
        @keyup.enter="handleLoadStock"
    />

    <el-button type="primary" size="small" @click="handleLoadStock">
      加载股票
    </el-button>

    <!-- 自选股状态 -->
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
import { ref } from "vue";
import { Star, StarFilled } from "@element-plus/icons-vue";

defineProps({
  period: {
    type: Number,
    default: 0,
  },
  isWatchlisted: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  "change-symbol",
  "change-period",
  "toggle-watchlist",
]);

const inputStockCode = ref("");

function clearInput() {
  inputStockCode.value = "";
}

function handleLoadStock() {
  const code = (inputStockCode.value || "").trim();
  if (!code) return;

  emit("change-symbol", code);
}

function handleChangePeriod(targetPeriod) {
  emit("change-period", targetPeriod);
}

function handleToggleWatchlist() {
  emit("toggle-watchlist");
}

defineExpose({
  clearInput,
});
</script>

<style scoped lang="less">
.symbol-toolbar {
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
