<template>
  <div id="kline" ref="klineRef"></div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import HQChart from "hqchart";
import "hqchart/src/jscommon/umychart.resource/css/tools.css";
import "hqchart/src/jscommon/umychart.resource/font/iconfont.css";
import { fetchKlineHistory, fetchAnnouncementInfo } from "../../../api/quote";

const props = defineProps({
  symbol: {
    type: String,
    required: true,
  },
  period: {
    type: Number,
    default: 0,
  },
});

const klineRef = ref(null);
let jsChart = null;

function createNetworkFilter() {
  return function NetworkFilter(data, callback) {
    data.PreventDefault = true;
    switch (data.Name) {
      case "KLineChartContainer::ReqeustHistoryMinuteData":
        break;
      case "KLineChartContainer::RequestMinuteRealtimeData":
        break;
      case "KLineChartContainer::RequestHistoryData":
        fetchKlineHistory(data.Request.Data.symbol)
            .then((resData) => {
              callback(resData);
            })
            .catch((error) => {
              alert(`获取股票数据失败，请检查后端服务是否正在运行。${error}`);
            });
        break;
      case "KLineChartContainer::RequestRealtimeData":
        break;
      case "AnnouncementInfo::RequestData":
        fetchAnnouncementInfo(data.Request.Symbol)
            .then((resData) => {
              callback(resData);
            })
            .catch((error) => {
              alert(`获取公告数据失败，请检查后端服务是否正在运行。${error}`);
            });
        break;
    }
  };
}

function getKLineOption(symbol, period = 0) {
  return {
    Type: "历史K线图",
    Symbol: symbol,
    NetworkFilter: createNetworkFilter(),
    Windows: [
      {
        Index: "MA",
        Args: [
          { Name: "M1", Value: 60 },
          { Name: "M2", Value: 60 },
          { Name: "M3", Value: 60 },
        ],
      },
      { Index: "VOL", Modify: false, Change: false },
    ],
    IsShowCorssCursorInfo: true,
    Border: {
      Left: 1,
      Right: 1,
      Top: 25,
      Bottom: 25,
    },
    KLine: {
      Right: 1,
      Period: period,
      PageSize: 150,
      IsShowTooltip: true,
      Info: ["公告"],
    },
    KLineTitle: {
      IsShowName: true,
      IsShowSettingInfo: true,
    },
  };
}

function handleResize() {
  const el = klineRef.value;
  if (!el) return;
  const parentWidth = el.parentElement ? el.parentElement.clientWidth : window.innerWidth - 24;
  const chartWidth = Math.max(parentWidth, 320);
  const chartHeight = Math.max(window.innerHeight - 130, 360);

  el.style.width = `${chartWidth}px`;
  el.style.height = `${chartHeight}px`;
  if (jsChart) {
    jsChart.OnSize();
  }
}

function initChart() {
  if (jsChart || !klineRef.value) return;
  const option = getKLineOption(props.symbol, props.period);
  const chart = HQChart.Chart.JSChart.Init(klineRef.value);
  chart.SetOption(option);
  jsChart = chart;
}

watch(
    () => props.symbol,
    (newVal, oldVal) => {
      if (newVal && newVal !== oldVal && jsChart) {
        jsChart.ChangeSymbol(newVal);
      }
    }
);

watch(
    () => props.period,
    (newVal, oldVal) => {
      if (newVal !== oldVal && jsChart) {
        jsChart.ChangePeriod(newVal);
      }
    }
);

onMounted(() => {
  handleResize();
  initChart();
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  jsChart = null;
});
</script>

<style scoped lang="less">
#kline {
  position: relative;
}
</style>