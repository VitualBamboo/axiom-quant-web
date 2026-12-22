import { ref } from "vue";
import { useStockToolbar } from "@/modules/toolbar/composables/useStockToolbar";

export function useQuote() {

    // ==================== 当前行情状态 ====================

    // 当前股票
    const currentStock = ref({
        stockCode: "002001",
        stockName: "新和成",
        market: "CN",
    });

    // 工具栏状态
    const {
        activePeriod: currentPeriod,
        handleChangePeriod,
    } = useStockToolbar();

    // 股票搜索框清空信号
    const searchClearCount = ref(0);

    // 统一切换当前股票
    function selectStock(stock) {
        currentStock.value = stock;
    }

    return {
        currentStock,
        currentPeriod,
        searchClearCount,
        selectStock,
        handleChangePeriod,
    };
}