import { defineStore } from "pinia";
import { useUserStore } from "./user";

// 根据用户 ID 生成独立的自选股存储键
function getStorageKey(userId) {
    return `axiom-quant-watchlist-${userId}`;
}

export const useWatchlistStore = defineStore("watchlist", {
    state: () => ({
        stocks: [],
    }),

    getters: {
        // 判断股票是否已加入自选
        isWatchlisted: (state) => (stockCode) => {
            return state.stocks.some(
                item => item.stockCode === stockCode
            );
        },
    },

    actions: {
        // 获取当前用户的存储键
        getCurrentStorageKey() {
            const userStore = useUserStore();

            return getStorageKey(userStore.user.userId);
        },

        // 从当前用户的本地存储读取自选股
        loadFromStorage() {
            const storageKey = this.getCurrentStorageKey();
            const storedStocks = localStorage.getItem(storageKey);

            if (!storedStocks) {
                this.stocks = [];
                return;
            }

            try {
                const stocks = JSON.parse(storedStocks);

                this.stocks = stocks.map(item => ({
                    stockCode: item.stockCode,
                    stockName: item.stockName,
                }));
            } catch {
                this.stocks = [];
            }
        },

        // 保存当前用户的自选股
        saveToStorage() {
            const storageKey = this.getCurrentStorageKey();

            localStorage.setItem(
                storageKey,
                JSON.stringify(this.stocks)
            );
        },

        // 添加自选股
        addStock(stock) {
            const stockCode = stock.stockCode?.trim();

            if (!stockCode || this.isWatchlisted(stockCode)) {
                return false;
            }

            this.stocks.push({
                stockCode,
                stockName: stock.stockName || stockCode,
            });

            this.saveToStorage();

            return true;
        },

        // 删除自选股
        removeStock(stockCode) {
            const index = this.stocks.findIndex(
                item => item.stockCode === stockCode
            );

            if (index === -1) {
                return false;
            }

            this.stocks.splice(index, 1);
            this.saveToStorage();

            return true;
        },
    },
});