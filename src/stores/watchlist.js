
import { defineStore } from "pinia";

const STORAGE_KEY = "axiom-quant-watchlist";

export const useWatchlistStore = defineStore("watchlist", {
    state: () => ({
        stocks: [],
    }),

    getters: {
        isWatchlisted: (state) => (stockCode) => {
            const code = String(stockCode || "").trim();

            return state.stocks.some(
                (item) => item.stockCode === code
            );
        },
    },

    actions: {
        // 从 localStorage 加载自选股
        loadFromStorage() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (!raw) return;

                const stocks = JSON.parse(raw);

                if (Array.isArray(stocks)) {
                    this.stocks = stocks
                        .filter(
                            (item) =>
                                item &&
                                typeof item.stockCode === "string" &&
                                item.stockCode.trim()
                        )
                        .map((item) => ({
                            stockCode: item.stockCode.trim(),
                            stockName: item.stockName || item.stockCode.trim(),
                        }));
                }
            } catch (error) {
                console.error("读取自选股失败：", error);
                this.stocks = [];
            }
        },

        // 保存自选股到 localStorage
        saveToStorage() {
            try {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(this.stocks)
                );
            } catch (error) {
                console.error("保存自选股失败：", error);
            }
        },

        // 添加自选股
        addStock(stock) {
            const stockCode = String(stock?.stockCode || "").trim();

            if (!stockCode || this.isWatchlisted(stockCode)) {
                return false;
            }

            this.stocks.push({
                stockCode,
                stockName: stock.stockName || stock.name || stockCode,
            });

            this.saveToStorage();
            return true;
        },

        // 删除自选股
        removeStock(stockCode) {
            const code = String(stockCode || "").trim();

            const index = this.stocks.findIndex(
                (item) => item.stockCode === code
            );

            if (index === -1) return false;

            this.stocks.splice(index, 1);
            this.saveToStorage();
            return true;
        },
    },
});
