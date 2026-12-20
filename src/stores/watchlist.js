import { defineStore } from "pinia";
import { useUserStore } from "./user";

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
        // 获取当前用户的自选股本地存储键
        getWatchlistKey() {
            const userStore = useUserStore();
            return `axiom-quant-watchlist-${userStore.user.userId}`;
        },

        // 从本地存储读取自选股
        loadFromStorage() {
            const storedStocks = localStorage.getItem(this.getWatchlistKey());
            this.stocks = JSON.parse(storedStocks || "[]");
        },

        // 保存自选股到本地存储
        saveToStorage() {
            localStorage.setItem(
                this.getWatchlistKey(),
                JSON.stringify(this.stocks)
            );
        },

        // 添加自选股
        addStock(stock) {
            const stockCode = stock.stockCode.trim();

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
