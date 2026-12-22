import { computed } from "vue";
import { storeToRefs } from "pinia";
import { ElMessage } from "element-plus";
import { useWatchlistStore } from "../stores/watchlist";

export function useWatchlist(currentStock) {

    const watchlistStore = useWatchlistStore();

    // 初始化本地自选股
    watchlistStore.loadFromStorage();

    // 自选股列表
    const { stocks: watchlist } = storeToRefs(watchlistStore);

    // 当前股票是否已加入自选
    const isWatchlisted = computed(() => {
        return currentStock.value
            ? watchlistStore.isWatchlisted(currentStock.value)
            : false;
    });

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

    // 删除指定自选股
    function handleRemoveWatchlistStock(stock) {
        const success = watchlistStore.removeStock(stock);

        if (success) {
            ElMessage.success("已取消自选");
        }
    }

    return {
        watchlist,
        isWatchlisted,
        handleToggleWatchlist,
        handleRemoveWatchlistStock,
    };
}