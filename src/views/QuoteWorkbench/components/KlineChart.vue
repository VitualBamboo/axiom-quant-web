<template>
  <!-- K线图容器 -->
  <div ref="klineRef" class="kline-chart"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { init, dispose } from "klinecharts";
import { fetchKlineHistory } from "@/api/quote";

// 接收父组件传入的股票代码
const props = defineProps({
  symbol: {
    type: String,
    required: true,
  },
});

// K线图容器 DOM
const klineRef = ref(null);

// KLineChart 实例，不需要参与 Vue 响应式渲染
let chart = null;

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
 * 加载历史K线数据。
 *
 * KLineChart 初始化、切换股票或需要加载数据时，
 * 会通过 getBars 调用此方法。
 */
async function loadKlineData({ symbol, callback }) {
  try {
    const response = await fetchKlineHistory(symbol.ticker);

    // 接口一次返回完整历史数据，不需要继续分页
    callback(response.data || [], false);

    // 数据加载完成后，让最新K线贴近右侧
    chart?.setOffsetRightDistance(0);
  } catch (error) {
    console.error("获取股票 K 线数据失败：", error);

    // 请求失败时返回空数据，结束本次加载
    callback([], false);
  }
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
    ticker: props.symbol,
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

  // 副图：叠加VOL
  chart.createIndicator("VOL");

}

/**
 * 监听股票代码变化，切换图表数据。
 */
watch(
    () => props.symbol,
    (newSymbol, oldSymbol) => {
      if (!chart || !newSymbol || newSymbol === oldSymbol) {
        return;
      }

      // 修改股票代码后，KLineChart 会重新触发数据加载
      chart.setSymbol({
        ticker: newSymbol,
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
  if (chart) {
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
</style>
