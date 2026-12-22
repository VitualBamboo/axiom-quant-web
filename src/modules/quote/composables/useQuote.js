import { ref } from "vue";

export function useQuote() {

    // ==================== 当前行情状态 ====================

    // 当前股票
    const currentStock = ref({
        stockCode: "002001",
        stockName: "新和成",
        market: "CN",
    });

    // 当前 K 线周期
    const currentPeriod = ref(0);

    // 切换 K 线周期
    function handleChangePeriod(period) {
        currentPeriod.value = period;
    }

    // 股票搜索框清空信号
    const searchClearCount = ref(0);

    // 统一切换当前股票
    function handleSelectStock(stock) {
        currentStock.value = stock;
    }

    return {
        currentStock,
        currentPeriod,
        searchClearCount,
        handleSelectStock,
        handleChangePeriod,
    };
}