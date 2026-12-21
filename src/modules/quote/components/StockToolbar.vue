<template>
  <div class="stock-toolbar">
    <!-- 搜索栏 -->
    <el-autocomplete
        v-model="searchKeyword"
        :fetch-suggestions="querySearch"
        :trigger-on-focus="false"
        :debounce="300"
        :highlight-first-item="true"
        value-key="stockName"
        placeholder="输入股票名称或代码"
        size="small"
        clearable
        style="width: 220px"
        @select="handleSelectStock"
    >
      <template #default="{ item }">
        <!-- 智能联想 -->
        <div class="stock-suggestion">
          <span class="stock-name">{{ item.stockName }}</span>
          <span class="stock-code">{{ item.stockCode }}</span>
          <span class="stock-market">{{ item.market === "CN" ? "A股" : item.market }}</span>
        </div>
      </template>
    </el-autocomplete>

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
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { Star, StarFilled } from "@element-plus/icons-vue";
import { searchStockBasic } from "@/api/quote";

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
  "change-stock",
  "change-period",
  "toggle-watchlist",
]);

const searchKeyword = ref("");

// 搜索股票
async function querySearch(keyword, callback) {
  const query = keyword.trim();

  if (!query) {
    callback([]);
    return;
  }

  try {
    const stocks = await searchStockBasic(query);
    callback(stocks || []);
  } catch (error) {
    callback([]);
    ElMessage.error("股票搜索失败");
  }
}

// 选择股票
function handleSelectStock(stock) {
  searchKeyword.value = stock.stockName;
  emit("change-stock", stock);
}

// 清空搜索框
function clearInput() {
  searchKeyword.value = "";
}

// 切换 K 线周期
function handleChangePeriod(targetPeriod) {
  emit("change-period", targetPeriod);
}

// 切换自选股
function handleToggleWatchlist() {
  emit("toggle-watchlist");
}

defineExpose({
  clearInput,
});
</script>

<style scoped lang="less">
.stock-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.stock-suggestion {
  display: flex;
  align-items: center;
  gap: 10px;

  .stock-name {
    flex: 1;
    color: #303133;
  }

  .stock-code {
    color: #909399;
    font-size: 12px;
  }

  .stock-market {
    color: #409eff;
    font-size: 11px;
  }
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
