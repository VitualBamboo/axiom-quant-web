import { ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { ElMessage } from "element-plus";
import { useWatchlistStore } from "@/modules/watchlist/stores/watchlist";
import { useQuoteKeyboard } from "./useQuoteKeyboard";

export function useQuoteWorkbench() {

    // ==================== 自选股 Store ====================

    const watchlistStore = useWatchlistStore();

    // 页面初始化时读取本地自选股
    watchlistStore.loadFromStorage();

    // 从 Store 中获取响应式自选股列表
    const { stocks: watchlist } = storeToRefs(watchlistStore);

    // ==================== 当前行情状态 ====================

    // 当前股票
    const currentStock = ref({
        stockCode: "002001",
        stockName: "新和成",
        market: "CN",
    });

    // 当前股票是否已加入自选
    const isWatchlisted = computed(() => {
        return watchlistStore.isWatchlisted(currentStock.value);
    });

    // 当前导航指数
    const selectedIndexCode = ref("");

    // 当前 K 线周期
    const activePeriod = ref(0);
    // 股票搜索框清空信号
    const searchClearCount = ref(0);

    const indexNavRef = ref(null);

    // 键盘左右切换指数成分股
    useQuoteKeyboard(indexNavRef);

    // ==================== 自选股操作 ====================

    // 通过自选股切换股票
    function handleSelectWatchlistStock(stock) {
        selectStock(stock);
        searchClearCount.value++;
    }

    // 删除自选股
    function handleRemoveWatchlistStock(stock) {
        const success = watchlistStore.removeStock(stock);

        if (success) {
            ElMessage.success("已取消自选");
        }
    }

    // 添加或取消当前股票的自选状态
    function handleToggleWatchlist() {
        const stock = currentStock.value;

        if (!stock) return;

        if (watchlistStore.isWatchlisted(stock)) {
            watchlistStore.removeStock(stock);
            ElMessage.success("已取消自选");
        } else {
            const success = watchlistStore.addStock(stock);

            if (success) {
                ElMessage.success("已加入自选");
            }
        }
    }

    // ==================== 股票切换 ====================
    // 统一切换当前股票
    function selectStock(stock, clearIndex = true) {
        currentStock.value = stock;

        if (clearIndex) {
            selectedIndexCode.value = "";
        }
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

    // 切换 K 线周期
    function handleChangePeriod(period) {
        activePeriod.value = period;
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
