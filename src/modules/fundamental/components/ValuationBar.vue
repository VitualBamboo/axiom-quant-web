
<template>
  <div v-if="stock?.stockCode" class="valuation-bar">
    <span class="metric code-tag">
      <strong>{{ stock.stockCode }}</strong>
    </span>
    <span class="metric name-tag" :title="latestValue.stockName || '--'">
      <strong>{{ latestValue.stockName || "--" }}</strong>
    </span>
    <span class="metric">
      <span class="label">ROE</span>
      <span class="val">{{ formatNum(latestValue.roe) }}</span>
    </span>
    <span class="metric">
      <span class="label">市净率</span>
      <span class="val">{{ formatNum(latestValue.pb) }}</span>
    </span>
    <span class="metric">
      <span class="label">静态PE</span>
      <span class="val">{{ formatNum(latestValue.peStatic) }}</span>
    </span>
    <span class="metric">
      <span class="label">PEG</span>
      <span class="val">{{ hasValue(latestValue.peg) ? latestValue.peg : "--" }}</span>
    </span>
    <span class="metric">
      <span class="label">总市值</span>
      <span class="val">{{ formatYi(latestValue.marketCapital) }}</span>
    </span>
    <span class="metric">
      <span class="label">流通市值</span>
      <span class="val">{{ formatYi(latestValue.circulatingMarketValue) }}</span>
    </span>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { fetchStockLatestValue } from "@/api/quote";

const props = defineProps({
  stock: {
    type: Object,
    required: true,
  },
});

const latestValue = ref({});

function hasValue(val) {
  return val !== null && val !== undefined && val !== "";
}

function formatNum(val) {
  if (!hasValue(val) || Number.isNaN(Number(val))) {
    return "--";
  }
  return Number(val).toFixed(2);
}

function formatYi(val) {
  if (!hasValue(val) || Number.isNaN(Number(val))) {
    return "--";
  }
  return `${(Number(val) / 100000000).toFixed(2)} 亿`;
}

async function loadValue(code) {
  try {
    const data = await fetchStockLatestValue(code);
    latestValue.value = data || {};
  } catch (error) {
    alert(`获取估值数据失败，请检查后端服务是否正在运行。${error}`);
  }
}

watch(
    () => props.stock,
    (stock) => {
      latestValue.value = {};

      if (stock?.stockCode) {
        loadValue(stock.stockCode);
      }
    },
    { immediate: true }
);
</script>

<style scoped lang="less">
.valuation-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  color: #303133;

  .metric {
    background-color: #f8f9fb;
    padding: 4px 10px;
    border-radius: 4px;
    border: 1px solid #e4e7ed;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    line-height: 1.2;

    .label {
      color: #909399;
      font-size: 12px;
    }

    .val {
      font-weight: 600;
      color: #303133;
    }

    &.code-tag strong {
      color: #409eff;
      font-weight: 600;
    }

    &.name-tag {
      max-width: 240px;

      strong {
        color: #303133;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}
</style>
