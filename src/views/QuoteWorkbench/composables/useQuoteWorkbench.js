import { ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { ElMessage } from "element-plus";
import { useWatchlistStore } from "@/stores/watchlist";
import { useQuoteKeyboard } from "./useQuoteKeyboard";

export function useQuoteWorkbench() {

    // ==================== 自选股 Store ====================

    const watchlistStore = useWatchlistStore();

    // 页面初始化时读取本地自选股
    watchlistStore.loadFromStorage();

    // 从 Store 中获取响应式自选股列表
    const { stocks: watchlist } = storeToRefs(watchlistStore);

    // ==================== 当前行情状态 ====================

    // 当前行情证券
    const currentSymbol = ref("002001");

    // 当前证券是否已加入自选
    const isWatchlisted = computed(() => {
        return watchlistStore.isWatchlisted(currentSymbol.value);
    });

    // 当前导航指数
    const selectedIndexCode = ref("");

    // 当前 K 线周期
    const activePeriod = ref(0);

    const toolbarRef = ref(null);
    const indexNavRef = ref(null);

    // 键盘左右切换指数成分股
    useQuoteKeyboard(indexNavRef);

    // ==================== 自选股操作 ====================

    // 通过自选股切换证券
    function handleSelectWatchlistStock(stockCode) {
        currentSymbol.value = stockCode;
        selectedIndexCode.value = "";
    }

    // 删除自选股
    function handleRemoveWatchlistStock(stockCode) {
        const success = watchlistStore.removeStock(stockCode);

        if (success) {
            ElMessage.success("已取消自选");
        }
    }

    // 添加或取消当前证券的自选状态
    function handleToggleWatchlist() {
        const stockCode = currentSymbol.value;

        if (!stockCode) return;

        if (watchlistStore.isWatchlisted(stockCode)) {
            watchlistStore.removeStock(stockCode);
            ElMessage.success("已取消自选");
        } else {
            const success = watchlistStore.addStock({
                stockCode,
                stockName: stockCode,
            });

            if (success) {
                ElMessage.success("已加入自选");
            }
        }
    }

    // ==================== 证券切换 ====================

    // 切换指数时清理股票输入框
    function handleIndexChange() {
        if (toolbarRef.value) {
            toolbarRef.value.clearInput();
        }
    }

    // 通过工具栏输入股票代码
    function handleChangeSymbol(stockCode) {
        currentSymbol.value = stockCode;
        selectedIndexCode.value = "";
    }

    // 通过指数成分股选择股票
    function handleSelectComponentStock(stockCode) {
        currentSymbol.value = stockCode;
    }

    // 切换 K 线周期
    function handleChangePeriod(period) {
        activePeriod.value = period;
    }

    return {
        watchlist,
        currentSymbol,
        isWatchlisted,
        selectedIndexCode,
        activePeriod,
        toolbarRef,
        indexNavRef,
        handleSelectWatchlistStock,
        handleRemoveWatchlistStock,
        handleToggleWatchlist,
        handleIndexChange,
        handleChangeSymbol,
        handleSelectComponentStock,
        handleChangePeriod,
    };
}