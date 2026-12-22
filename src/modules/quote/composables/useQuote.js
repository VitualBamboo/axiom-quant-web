import { ref } from "vue";
import { useStockToolbar } from "@/modules/toolbar/composables/useStockToolbar";
import { useKeyboard } from "../../../composables/useKeyboard.js";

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

    // 指数导航组件实例引用，用于键盘切换成分股时调用暴露的方法
    const indexNavigatorRef = ref(null);

    // 键盘左右切换指数成分股
    useKeyboard(indexNavigatorRef);

    // ==================== 股票切换 ====================

    // 统一切换当前股票
    function selectStock(stock) {
        currentStock.value = stock;
    }

    return {
        currentStock,
        currentPeriod,
        searchClearCount,
        indexNavigatorRef,
        selectStock,
        handleChangePeriod,
    };
}