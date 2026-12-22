<template>
  <el-autocomplete
      ref="autocompleteRef"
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
      @blur="handleBlur"
  >
    <template #default="{ item }">
      <div class="stock-suggestion">
        <span class="stock-name">{{ item.stockName }}</span>
        <span class="stock-code">{{ item.stockCode }}</span>
        <span class="stock-market">
          {{ item.market === "CN" ? "A股" : item.market }}
        </span>
      </div>
    </template>
  </el-autocomplete>
</template>

<script setup>
import { ref, nextTick } from "vue";
import { ElMessage } from "element-plus";
import { searchStockBasic } from "@/api/quote";

const emit = defineEmits(["select-stock"]);
const autocompleteRef = ref(null);
const searchKeyword = ref("");

// 输入框失去焦点时清空
function handleBlur() {
  searchSession++;
  searchKeyword.value = "";
  autocompleteRef.value.suggestions = [];
  autocompleteRef.value.close();
}

let searchSession = 0;

// 搜索股票
async function querySearch(keyword, callback) {
  const query = keyword.trim();

  if (!query) {
    callback([]);
    return;
  }

  const currentSession = searchSession;

  try {
    const stocks = await searchStockBasic(query);

    if (currentSession !== searchSession) {
      callback([]);
      return;
    }

    callback(stocks || []);
  } catch (error) {
    callback([]);
    ElMessage.error("股票搜索失败");
  }
}

// 选择股票
async function handleSelectStock(stock) {
  searchKeyword.value = "";
  emit("select-stock", stock);

  await nextTick();
  autocompleteRef.value?.blur();
}
</script>

<style scoped lang="less">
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
</style>