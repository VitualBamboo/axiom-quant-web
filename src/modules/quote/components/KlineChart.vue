
<template>
  <!-- K线图容器 -->
  <div ref="klineRef" class="kline-chart">
    <!-- 公告图标覆盖层 -->
    <div class="announcement-layer">
      <div
          v-for="(item, index) in announcementMarkers"
          :key="`${item.timestamp}-${index}`"
          class="announcement-marker"
          :style="{ left: `${item.x}px`, top: `${item.y}px` }"
          :title="item.title"
      >
        <Document />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { init, dispose } from "klinecharts";
import { Document } from "@element-plus/icons-vue";
import {
  fetchKlineHistory,
  fetchAnnouncementInfo,
} from "@/api/quote";

// 接收父组件传入的股票对象
const props = defineProps({
  stock: {
    type: Object,
    required: true,
  },
});

// K线图容器 DOM
const klineRef = ref(null);

// 公告图标位置
const announcementMarkers = ref([]);

// KLineChart 实例
let chart = null;

// 用于合并连续的位置更新
let animationFrameId = null;

// 当前股票匹配后的公告数据
let currentMatchedAnnouncements = [];

/**
 * K线图样式配置。
 */
const chartStyles = {
  candle: {
    // 上涨空心、下跌实心
    type: "candle_up_stroke",

    bar: {
      upColor: "#F04444",
      downColor: "#00A878",
      noChangeColor: "#888888",
      upBorderColor: "#F04444",
      downBorderColor: "#00A878",
      noChangeBorderColor: "#888888",
      upWickColor: "#F04444",
      downWickColor: "#00A878",
      noChangeWickColor: "#888888",
    },

    // 隐藏最新价格线和价格标签
    priceMark: {
      last: {
        show: false,
      },
    },
  },
};

/**
 * 加载历史K线数据和公告数据。
 *
 * 接口一次返回完整历史数据，不需要继续分页。
 */
async function loadKlineData({ symbol, callback }) {
  try {
    const stockCode = symbol.ticker;
    const response = await fetchKlineHistory(stockCode);
    const klineList = response.data || [];

    // 返回K线数据
    callback(klineList, false);

    // 最新K线贴近右侧
    chart?.setOffsetRightDistance(0);

    // 加载公告并匹配对应K线
    const announcementList = await loadAnnouncementData(stockCode);

    currentMatchedAnnouncements = matchAnnouncementsWithKlines(
        announcementList,
        klineList
    );

    // 更新公告图标位置
    scheduleAnnouncementPositionUpdate();

  } catch (error) {
    console.error("获取股票 K 线数据失败：", error);

    // 请求失败时返回空数据，结束本次加载
    callback([], false);
  }
}

/**
 * 加载股票公告数据。
 */
async function loadAnnouncementData(stockCode) {
  try {
    const response = await fetchAnnouncementInfo(stockCode);
    return response.report || [];
  } catch (error) {
    console.error("获取股票公告数据失败：", error);
    return [];
  }
}

/**
 * 根据公告日期匹配对应的K线。
 *
 * 公告日期格式为 yyyyMMdd。
 * K线 timestamp 为毫秒时间戳。
 */
function matchAnnouncementsWithKlines(announcementList, klineList) {
  // 建立交易日期与K线数据的映射
  const klineMap = new Map();

  klineList.forEach((kline) => {
    const date = new Date(kline.timestamp).toLocaleDateString("en-CA", {
      timeZone: "Asia/Shanghai",
    });

    klineMap.set(date, kline);
  });

  // 为每条公告找到对应的K线
  return announcementList.map((announcement) => {
    const date = String(announcement.releasedate);

    const announcementDate =
        `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;

    return {
      ...announcement,
      kline: klineMap.get(announcementDate) || null,
    };
  });
}

/**
 * 安排公告图标位置更新。
 *
 * 使用 requestAnimationFrame 合并连续的位置更新。
 */
function scheduleAnnouncementPositionUpdate() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
  }

  animationFrameId = requestAnimationFrame(() => {
    animationFrameId = null;
    updateAnnouncementPositions();
  });
}

/**
 * 根据公告对应的K线计算图标位置。
 *
 * 将公告图标显示在对应K线最高价的上方。
 */
function updateAnnouncementPositions() {
  if (!chart || !klineRef.value) {
    return;
  }

  const markers = [];

  // 记录同一交易日的公告数量，避免图标重叠
  const dateCountMap = new Map();

  currentMatchedAnnouncements.forEach((announcement) => {
    const kline = announcement.kline;

    // 没有匹配到交易日的公告暂不显示
    if (!kline) {
      return;
    }

    // 将K线时间和最高价转换为图表坐标
    const point = chart.convertToPixel(
        {
          timestamp: kline.timestamp,
          value: Number(kline.high),
        },
        {
          paneId: "candle_pane",
          absolute: true,
        }
    );

    if (
        !point ||
        !Number.isFinite(point.x) ||
        !Number.isFinite(point.y)
    ) {
      return;
    }

    // 超出图表横向范围时不显示
    if (point.x < 0 || point.x > klineRef.value.clientWidth) {
      return;
    }

    const dateKey = String(announcement.releasedate);
    const sameDateIndex = dateCountMap.get(dateKey) || 0;

    dateCountMap.set(dateKey, sameDateIndex + 1);

    // 同一交易日有多条公告时，依次向上排列
    const top = Math.max(4, point.y - 24 - sameDateIndex * 20);

    // 公告标题和类型作为鼠标悬停提示
    const title = [
      announcement.title,
      ...(announcement.type || []),
    ].filter(Boolean).join("\n");

    markers.push({
      timestamp: kline.timestamp,
      x: point.x,
      y: top,
      title,
    });
  });

  announcementMarkers.value = markers;
}

/**
 * 图表滚动、缩放或可见范围变化时，
 * 重新计算公告图标位置。
 */
function handleChartPositionChange() {
  scheduleAnnouncementPositionUpdate();
}

/**
 * 初始化K线图。
 */
function initChart() {
  if (!klineRef.value || chart) {
    return;
  }

  // 创建图表实例
  chart = init(klineRef.value, {
    locale: "zh-CN",
    timezone: "Asia/Shanghai",
    styles: chartStyles,
    layout: {
      yAxis: {
        position: "right",
      },
    },
  });

  // 设置当前股票
  chart.setSymbol({
    ticker: props.stock.stockCode,
    pricePrecision: 4,
    volumePrecision: 0,
  });

  // 设置日K周期
  chart.setPeriod({
    span: 1,
    type: "day",
  });

  // 注册历史数据加载器
  chart.setDataLoader({
    getBars: loadKlineData,
  });

  // 设置K线宽度
  chart.setBarSpace(6);

  // 禁止鼠标滚轮缩放
  chart.setZoomEnabled(false);

  // 最新K线贴近右侧，并限制最大右侧留白
  chart.setOffsetRightDistance(0);
  chart.setMaxOffsetRightDistance(0);

  // 主图：叠加MA60
  chart.createIndicator(
      {
        name: "MA",
        calcParams: [60],
        paneId: "candle_pane",
      },
      true
  );

  // 副图：成交量VOL
  chart.createIndicator("VOL");

  // 监听图表滚动、缩放和可见范围变化
  chart.subscribeAction("onScroll", handleChartPositionChange);
  chart.subscribeAction("onZoom", handleChartPositionChange);
  chart.subscribeAction(
      "onVisibleRangeChange",
      handleChartPositionChange
  );
}

/**
 * 监听股票对象变化，切换图表数据。
 */
watch(
    () => props.stock,
    (newStock, oldStock) => {
      if (
          !chart ||
          !newStock ||
          newStock.stockCode === oldStock?.stockCode
      ) {
        return;
      }

      // 清除上一只股票的公告数据
      announcementMarkers.value = [];
      currentMatchedAnnouncements = [];

      // 修改股票代码后，KLineChart 会重新触发数据加载
      chart.setSymbol({
        ticker: newStock.stockCode,
        pricePrecision: 4,
        volumePrecision: 0,
      });
    }
);

/**
 * 组件挂载时初始化图表。
 */
onMounted(() => {
  initChart();
});

/**
 * 组件销毁前释放图表资源。
 */
onBeforeUnmount(() => {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  if (chart) {
    // 取消图表事件监听
    chart.unsubscribeAction("onScroll", handleChartPositionChange);
    chart.unsubscribeAction("onZoom", handleChartPositionChange);
    chart.unsubscribeAction(
        "onVisibleRangeChange",
        handleChartPositionChange
    );

    // 释放图表资源
    dispose(klineRef.value);
    chart = null;
  }
});
</script>

<style scoped lang="less">
.kline-chart {
  position: relative;
  width: 100%;
  height: 500px;
}

// 公告图标覆盖层
.announcement-layer {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
}

// 单个公告图标
.announcement-marker {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  color: #409eff;
  font-size: 17px;
  cursor: pointer;
  pointer-events: auto;
  transform: translateX(-50%);
}
</style>
