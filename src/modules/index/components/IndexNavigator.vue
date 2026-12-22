<template>
  <div class="security-navigator">
    <div class="navigator-title">市场指数</div>

    <div
        ref="indexListRef"
        class="index-list"
        tabindex="0"
    >
      <div
          v-for="index in indexOptions"
          :key="index.code"
          class="index-group"
      >
        <!-- 指数名称 -->
        <div
            class="index-header"
            @click="toggleIndex(index.code)"
        >
          <el-icon class="expand-icon">
            <ArrowDown v-if="expandedIndexCode === index.code" />
            <ArrowRight v-else />
          </el-icon>

          <span class="index-name">{{ index.name }}</span>

          <span
              v-if="indexComponentsMap[index.code]"
              class="component-count"
          >
            {{ indexComponentsMap[index.code].length }}
          </span>
        </div>

        <!-- 指数成分股 -->
        <div
            v-if="expandedIndexCode === index.code"
            class="component-list"
        >
          <div
              v-if="loadingMap[index.code]"
              class="list-message"
          >
            正在加载...
          </div>

          <template v-else>
            <div
                v-for="(item, itemIndex) in indexComponentsMap[index.code] || []"
                :key="item.stockCode || itemIndex"
                class="stock-item"
                :class="{
                'is-active':
                  activeIndexCode === index.code &&
                  item.stockCode === currentStock?.stockCode &&
                  (!currentStock?.market || !item.market || item.market === currentStock.market)
              }"
                @click="selectStock(index.code, item, itemIndex)"
            >
              <span class="stock-name">
                {{ item.stockName || item.name || item.stockCode }}
              </span>

              <span class="stock-code">
                {{ item.stockCode }}
              </span>
            </div>

            <div
                v-if="!indexComponentsMap[index.code]?.length"
                class="list-message"
            >
              暂无成分股
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from "vue";
import { ArrowDown, ArrowRight } from "@element-plus/icons-vue";
import { fetchIndexComponents } from "@/api/quote";
import { useKeyboard } from "@/composables/useKeyboard.js";

const props = defineProps({
  currentStock: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits([
  "index-change",
  "select-stock",
]);

const indexOptions = [
  { name: "沪深300", code: "000300" },
  { name: "中证500", code: "000905" },
  { name: "中证1000", code: "000852" },
  { name: "标普500", code: "SPX" },
  { name: "港股通", code: "H50069" },
  { name: "纳斯达克100", code: "NDX" },
];

// 当前展开的指数，一次只允许展开一个
const expandedIndexCode = ref("");

// 当前用于键盘切换的指数
const activeIndexCode = ref("");

// 各指数成分股缓存
const indexComponentsMap = reactive({});

// 各指数加载状态
const loadingMap = reactive({});

// 各指数当前选中的成分股位置
const currentIndexMap = reactive({});

const indexListRef = ref(null);

// 外部切换股票时，同步指数高亮状态
watch(
    () => props.currentStock,
    (newStock) => {
      const indexCode = activeIndexCode.value;
      if (!indexCode) return;

      const components = indexComponentsMap[indexCode];
      if (!Array.isArray(components)) return;

      const matchedIndex = components.findIndex(
          (item) =>
              item.stockCode === newStock?.stockCode &&
              (!newStock?.market || !item.market || item.market === newStock.market)
      );

      if (matchedIndex === -1) {
        currentIndexMap[indexCode] = -1;
        expandedIndexCode.value = "";
        activeIndexCode.value = "";
      } else {
        currentIndexMap[indexCode] = matchedIndex;
      }
    }
);

// 加载指数成分股，已经加载过的数据不重复请求
async function loadIndexComponents(indexCode) {
  if (
      Object.prototype.hasOwnProperty.call(indexComponentsMap, indexCode) ||
      loadingMap[indexCode]
  ) {
    return;
  }

  loadingMap[indexCode] = true;

  try {
    const data = await fetchIndexComponents(indexCode);

    indexComponentsMap[indexCode] = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("获取指数成分股失败：", error);

    // 失败时不缓存空数组，允许下次重新展开时重试
    alert(`获取 ${indexCode} 成分股失败，请检查后端服务。`);
  } finally {
    loadingMap[indexCode] = false;
  }
}

// 展开或折叠指数
async function toggleIndex(indexCode) {
  if (expandedIndexCode.value === indexCode) {
    expandedIndexCode.value = "";
    activeIndexCode.value = "";
    return;
  }

  expandedIndexCode.value = indexCode;
  activeIndexCode.value = indexCode;

  indexListRef.value?.focus();

  emit("index-change");

  await loadIndexComponents(indexCode);
}

// 选择成分股
function selectStock(indexCode, item, itemIndex) {
  if (!item?.stockCode) return;

  activeIndexCode.value = indexCode;
  currentIndexMap[indexCode] = itemIndex;

  emit("select-stock", item);

  indexListRef.value?.focus();
}

// 上下键盘切换成分股
function changeStock(direction) {
  const indexCode = activeIndexCode.value;
  const components = indexComponentsMap[indexCode];

  if (!components?.length || loadingMap[indexCode]) return;

  let currentIndex = currentIndexMap[indexCode] ?? -1;

  currentIndex += direction;

  if (currentIndex < 0) {
    currentIndex = components.length - 1;
  } else if (currentIndex >= components.length) {
    currentIndex = 0;
  }

  currentIndexMap[indexCode] = currentIndex;

  const item = components[currentIndex];

  if (item?.stockCode) {
    emit("select-stock", item);
  }
}

function goPre() {
  changeStock(-1);
}

function goNext() {
  changeStock(1);
}

// 保留父组件原来的调用接口
defineExpose({
  goPre,
  goNext,
});

useKeyboard(indexListRef, {
  onPrevious: goPre,
  onNext: goNext,
});
</script>

<style scoped lang="less">
.security-navigator {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background-color: #ffffff;
}

.navigator-title {
  flex-shrink: 0;
  padding: 14px 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
}

.index-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px 0;
  outline: none;
}

.index-header {
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 12px;
  cursor: pointer;
  user-select: none;

  &:hover {
    background-color: #f5f7fa;
  }
}

.expand-icon {
  flex-shrink: 0;
  margin-right: 7px;
  font-size: 13px;
  color: #909399;
}

.index-name {
  flex: 1;
  font-size: 13px;
  color: #303133;
}

.component-count {
  font-size: 11px;
  color: #909399;
}

.component-list {
  padding: 2px 0 6px;
}

.stock-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
  padding: 0 10px 0 32px;
  cursor: pointer;

  &:hover {
    background-color: #f5f7fa;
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

.list-message {
  padding: 10px 32px;
  font-size: 12px;
  color: #909399;
}
</style>