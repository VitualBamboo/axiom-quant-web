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

defineProps({
  period: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(["change-symbol", "change-period"]);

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
</style>