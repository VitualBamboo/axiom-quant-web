import { ref } from "vue";
import { useWatchlist } from "@/modules/watchlist/composables/useWatchlist";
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

    // 自选股管理
    const watchlistState = useWatchlist(currentStock);

    const {
        watchlist,
        handleRemoveWatchlistStock,
    } = watchlistState;

    const {
        isWatchlisted,
        activePeriod,
        handleToggleWatchlist,
        handleChangePeriod,
    } = useStockToolbar({
        isWatchlisted: watchlistState.isWatchlisted,
        handleToggleWatchlist: watchlistState.handleToggleWatchlist,
    });

    // 当前导航指数
    const selectedIndexCode = ref("");

    // 股票搜索框清空信号
    const searchClearCount = ref(0);

    const indexNavRef = ref(null);

    // 键盘左右切换指数成分股
    useKeyboard(indexNavRef);

    // ==================== 股票切换 ====================

    // 统一切换当前股票
    function selectStock(stock, clearIndex = true) {
        currentStock.value = stock;

        if (clearIndex) {
            selectedIndexCode.value = "";
        }
    }

    // 通过自选股切换股票
    function handleSelectWatchlistStock(stock) {
        selectStock(stock);
        searchClearCount.value++;
    }

    // 切换指数时清理股票输入框
    function handleIndexChange() {
        searchClearCount.value++;
    }

    // 通过工具栏选择股票
    function handleChangeStock(stock) {
        selectStock(stock);
    }

    // 通过指数成分股选择股票
    function handleSelectComponentStock(stock) {
        // 不清空当前指数
        selectStock(stock, false);
    }

    return {
        watchlist,
        currentStock,
        isWatchlisted,
        selectedIndexCode,
        activePeriod,
        searchClearCount,
        indexNavRef,
        handleSelectWatchlistStock,
        handleRemoveWatchlistStock,
        handleToggleWatchlist,
        handleIndexChange,
        handleChangeStock,
        handleSelectComponentStock,
        handleChangePeriod,
    };
}