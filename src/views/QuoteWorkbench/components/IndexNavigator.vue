<template>
  <div class="index-navigator-wrap">
    <el-select
        :model-value="modelValue"
        placeholder="选择指数"
        size="small"
        clearable
        style="width: 140px"
        @change="onIndexChange"
    >
      <el-option label="沪深300" value="000300" />
      <el-option label="中证500" value="000905" />
      <el-option label="中证1000" value="000852" />
      <el-option label="标普500" value="SPX" />
      <el-option label="港股通" value="H50069" />
      <el-option label="纳斯达克100" value="NDX" />
    </el-select>

    <div
        v-if="modelValue && indexComponents.length > 0"
        class="index-navigator"
    >
      <el-button
          size="small"
          :icon="ArrowLeft"
          :disabled="!modelValue || indexComponents.length === 0"
          @click="goPre"
      />

      <el-progress
          class="index-progress"
          :percentage="progressPercentage"
          :stroke-width="10"
          :show-text="true"
          :format="formatProgress"
      />

      <el-button
          size="small"
          :icon="ArrowRight"
          :disabled="!modelValue || indexComponents.length === 0"
          @click="goNext"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { ArrowLeft, ArrowRight } from "@element-plus/icons-vue";
import { fetchIndexComponents } from "../../../api/quote";

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue", "index-change", "select-stock"]);

const indexComponents = ref([]);
const currentIndex = ref(-1);

const progressPercentage = computed(() => {
  if (!indexComponents.value.length || currentIndex.value < 0) return 0;
  return ((currentIndex.value + 1) / indexComponents.value.length) * 100;
});

watch(
    () => props.modelValue,
    (newVal) => {
      if (!newVal) {
        indexComponents.value = [];
        currentIndex.value = -1;
      }
    }
);

async function onIndexChange(indexCode) {
  const code = indexCode || "";
  emit("update:modelValue", code);
  emit("index-change");
  currentIndex.value = -1;

  if (!code) {
    indexComponents.value = [];
    return;
  }

  try {
    const data = await fetchIndexComponents(code);
    indexComponents.value = Array.isArray(data) ? data : [];
  } catch (error) {
    alert(`获取成员数据失败，请检查后端服务是否正在运行。${error}`);
  }
}

function formatProgress() {
  if (!indexComponents.value.length || currentIndex.value < 0) {
    return `0/${indexComponents.value.length || 0}`;
  }
  return `${currentIndex.value + 1}/${indexComponents.value.length}`;
}

function goPre() {
  if (!props.modelValue || !indexComponents.value.length) return;
  currentIndex.value--;
  if (currentIndex.value < 0) {
    currentIndex.value = indexComponents.value.length - 1;
  }
  const item = indexComponents.value[currentIndex.value];
  if (item && item.stockCode) {
    emit("select-stock", item.stockCode);
  }
}

function goNext() {
  if (!props.modelValue || !indexComponents.value.length) return;
  currentIndex.value++;
  if (currentIndex.value >= indexComponents.value.length) {
    currentIndex.value = 0;
  }
  const item = indexComponents.value[currentIndex.value];
  if (item && item.stockCode) {
    emit("select-stock", item.stockCode);
  }
}

defineExpose({
  goPre,
  goNext,
});
</script>

<style scoped lang="less">
.index-navigator-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.index-navigator {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #f5f7fa;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid #e4e7ed;

  .index-progress {
    width: 120px;

    :deep(.el-progress-bar) {
      padding-right: 48px;
      margin-right: -48px;
    }

    :deep(.el-progress__text) {
      margin-left: 8px;
      font-size: 12px !important;
      color: #606266;
      min-width: 40px;
    }
  }
}
</style>