import { ref } from "vue";

export function useStockToolbar({ isWatchlisted, handleToggleWatchlist }) {

    // 当前 K 线周期
    const activePeriod = ref(0);

    function handleChangePeriod(period) {
        activePeriod.value = period;
    }

    return {
        isWatchlisted,
        activePeriod,
        handleToggleWatchlist,
        handleChangePeriod,
    };
}